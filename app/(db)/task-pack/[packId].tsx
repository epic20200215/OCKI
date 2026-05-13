import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { OckiInlineStateCard } from '@/components/ui/OckiInlineStateCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenScaffold } from '@/components/ui/ScreenScaffold';
import { SubPageHeader } from '@/components/ui/SubPageHeader';
import { OckiTheme } from '@/constants/OckiTheme';
import { getTaskById, getTopicById } from '@/lib/data/tasks/registry';
import {
  getLatestResultCardByTaskId,
  type ResultCardRow,
} from '@/lib/db/resultCardRepository';
import { getRegionLabel } from '@/lib/regions/regionPresentation';
import { formatTaskStamp, getTaskPackById } from '@/lib/tasks/taskPacks';
import { useUserStore } from '@/lib/stores/userStore';

type PackTaskRow = {
  taskId: string;
  title: string;
  topicName: string;
  regionId: string;
  variantType: string;
  variantTypeRaw?: string;
  difficulty: string;
  isOnRail: boolean;
  isCompleted: boolean;
  latestResult: ResultCardRow | null;
};

function variantLabel(variantType: string | undefined) {
  if (variantType === 'mainline') return 'taskPack.variant_mainline';
  if (variantType === 'daily') return 'taskPack.variant_daily';
  if (variantType === 'onboarding') return 'taskPack.variant_onboarding';
  if (variantType === 'probe') return 'taskPack.variant_probe';
  return 'taskPack.variant_special';
}

export default function TaskPackDetailScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const { t } = useTranslation();
  const { packId } = useLocalSearchParams<{ packId?: string }>();
  const unlockedTaskPackIds = useUserStore((s) => s.unlockedTaskPackIds);
  const unlockTaskPackWithGems = useUserStore((s) => s.unlockTaskPackWithGems);
  const taskRailSlots = useUserStore((s) => s.taskRailSlots);
  const [resultCardMap, setResultCardMap] = useState<Record<string, ResultCardRow | null>>({});

  const activePackId = Array.isArray(packId) ? packId[0] : packId;
  const pack = activePackId ? getTaskPackById(activePackId) : undefined;
  const unlocked = !!pack && unlockedTaskPackIds.includes(pack.id);

  useFocusEffect(
    useCallback(() => {
      if (!pack) return;
      let alive = true;
      void Promise.all(
        pack.taskIds.map(async (taskId) => [
          taskId,
          await getLatestResultCardByTaskId(db, taskId),
        ] as const)
      ).then((entries) => {
        if (!alive) return;
        setResultCardMap(Object.fromEntries(entries));
      });

      return () => {
        alive = false;
      };
    }, [db, pack])
  );

  const rows = useMemo<PackTaskRow[]>(() => {
    if (!pack) return [];
    const railTaskIds = new Set(
      taskRailSlots.filter((slot) => !slot.locked).map((slot) => slot.task_id)
    );
    return pack.taskIds
      .map((taskId) => {
        const task = getTaskById(taskId);
        if (!task) return null;
        const topic = task.topic_id ? getTopicById(task.topic_id) : null;
        const latestResult = resultCardMap[taskId] ?? null;
        return {
          taskId,
          title: task.title,
          topicName: topic?.topic_name ?? t('taskPack.topic_fallback'),
          regionId: task.region_id,
          variantType: t(variantLabel(task.task_variant_type)),
          variantTypeRaw: task.task_variant_type,
          difficulty: task.ui_difficulty_badge ?? 'C',
          isOnRail: railTaskIds.has(taskId),
          isCompleted: !!latestResult,
          latestResult,
        } satisfies PackTaskRow;
      })
      .filter(Boolean) as PackTaskRow[];
  }, [pack, resultCardMap, t, taskRailSlots]);

  const completedCount = rows.filter((row) => row.isCompleted).length;
  const activeCount = rows.filter((row) => row.isOnRail).length;

  const handleUnlock = useCallback(() => {
    if (!pack) return;
    const result = unlockTaskPackWithGems(pack.id, pack.cost);
    if (result === 'already') return;
    if (result === 'no_gems') {
      Alert.alert(
        t('tasks.unlock_fail_title'),
        t('tasks.unlock_fail_body', { cost: pack.cost })
      );
      return;
    }
    Alert.alert(t('tasks.unlock_success_title'), t('tasks.unlock_success_body'));
  }, [pack, t, unlockTaskPackWithGems]);

  const openTaskRow = useCallback(
    (row: PackTaskRow) => {
      if (!unlocked) {
        handleUnlock();
        return;
      }
      if (row.isCompleted && row.latestResult) {
        router.push({
          pathname: '/result-detail/[cardId]' as never,
          params: { cardId: row.latestResult.card_id },
        });
        return;
      }
      if (row.isOnRail) {
        router.push({
          pathname: '/(db)/demo-task',
          params: {
            taskId: row.taskId,
            role: row.variantTypeRaw === 'mainline' ? 'main' : 'sub',
          },
        });
      }
    },
    [handleUnlock, router, unlocked]
  );

  if (!pack) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <ScreenScaffold scroll={false}>
          <SubPageHeader title={t('taskPack.title')} />
          <OckiInlineStateCard
            tone="white"
            icon="file-tray-outline"
            title={t('taskPack.missing_title')}
            body={t('taskPack.missing_body')}>
            <PrimaryButton
              title={t('taskPack.back')}
              onPress={() => router.replace('/(db)/(tabs)' as never)}
            />
          </OckiInlineStateCard>
        </ScreenScaffold>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenScaffold scroll>
        <SubPageHeader title={t(pack.titleKey as never)} backTo="/(db)/(tabs)" />

        <OckiCard tone={pack.tone} style={styles.heroCard}>
          <Text style={styles.heroBadge}>{t(pack.tagKey as never)}</Text>
          <Text style={styles.heroTitle}>{t(pack.titleKey as never)}</Text>
          <Text style={styles.heroBody}>{t(pack.bodyKey as never)}</Text>
          <Text style={styles.heroSub}>{pack.headline}</Text>
          <Text style={styles.heroSub}>{pack.kicker}</Text>
          <View style={styles.heroPills}>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillText}>{t('taskPack.hero_total', { count: rows.length })}</Text>
            </View>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillText}>{t('taskPack.hero_completed', { count: completedCount })}</Text>
            </View>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillText}>{t('taskPack.hero_active', { count: activeCount })}</Text>
            </View>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillText}>
                {unlocked
                  ? t('tasks.unlocked')
                  : t('taskPack.hero_unlock_cost', { cost: pack.cost })}
              </Text>
            </View>
          </View>
          <View style={styles.heroRegionRow}>
            {pack.regionHints.map((hint) => (
              <View key={hint} style={styles.regionPill}>
                <Ionicons
                  name="location-outline"
                  size={12}
                  color={OckiTheme.color.outlineStrong}
                />
                <Text style={styles.regionPillText}>{getRegionLabel(hint)}</Text>
              </View>
            ))}
          </View>
          {!unlocked ? (
            <PrimaryButton title={t('tasks.enter_pack' as never)} onPress={handleUnlock} />
          ) : null}
        </OckiCard>

        <OckiCard tone="white" style={styles.infoCard}>
          <Text style={styles.infoTitle}>{t('taskPack.info_title')}</Text>
          <Text style={styles.infoBody}>{t('taskPack.info_body')}</Text>
        </OckiCard>

        <View style={styles.list}>
          {rows.map((row) => {
            const stateLabel = !unlocked
              ? t('taskPack.state_preview')
              : row.isCompleted
                ? t('taskPack.state_done')
                : row.isOnRail
                  ? t('taskPack.state_active')
                  : t('taskPack.state_pending');
            const actionLabel = !unlocked
              ? t('taskPack.action_unlock')
              : row.isCompleted
                ? t('taskPack.action_result')
                : row.isOnRail
                  ? t('taskPack.action_continue')
                  : t('taskPack.action_locked');

            return (
              <OckiCard
                key={row.taskId}
                tone={row.isCompleted ? 'mint' : row.isOnRail ? 'yellow' : 'white'}
                style={styles.taskCard}>
                <View style={styles.taskHeader}>
                  <View style={styles.taskHeaderMain}>
                    <Text style={styles.taskTitle}>{row.title}</Text>
                    <Text style={styles.taskMeta}>
                      {row.topicName} · {getRegionLabel(row.regionId)} · {row.variantType}
                    </Text>
                  </View>
                  <View style={styles.statusPill}>
                    <Text style={styles.statusPillText}>{stateLabel}</Text>
                  </View>
                </View>
                <View style={styles.detailRow}>
                  <View style={styles.detailPill}>
                    <Text style={styles.detailPillText}>{t('taskPack.detail_difficulty', { value: row.difficulty })}</Text>
                  </View>
                  {row.latestResult ? (
                    <View style={styles.detailPill}>
                      <Text style={styles.detailPillText}>
                        {formatTaskStamp(row.latestResult.created_at)}
                      </Text>
                    </View>
                  ) : null}
                </View>
                <PrimaryButton
                  title={actionLabel}
                  tone={row.isCompleted || row.isOnRail || !unlocked ? 'primary' : 'outline'}
                  onPress={() => openTaskRow(row)}
                  disabled={unlocked && !row.isCompleted && !row.isOnRail}
                />
              </OckiCard>
            );
          })}
        </View>
      </ScreenScaffold>
    </>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    marginBottom: 14,
    gap: 10,
  },
  heroBadge: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  heroTitle: {
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  heroBody: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  heroSub: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    color: OckiTheme.color.outlineStrong,
  },
  heroPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  heroPill: {
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  heroPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  heroRegionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  regionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFDF7',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  regionPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: OckiTheme.color.outlineStrong,
  },
  infoCard: {
    marginBottom: 14,
    gap: 6,
  },
  infoTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  infoBody: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  list: {
    gap: 12,
    paddingBottom: 12,
  },
  taskCard: {
    gap: 10,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  taskHeaderMain: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  taskMeta: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  statusPill: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  detailRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  detailPill: {
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#C8CEE1',
    backgroundColor: '#F7F8FC',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  detailPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  emptyCard: {
    marginTop: 40,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
    color: OckiTheme.color.outlineStrong,
  },
});
