import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { CompletedTaskCard } from '@/components/tasks/CompletedTaskCard';
import { TaskPackCard } from '@/components/tasks/TaskPackCard';
import { OckiInlineStateCard } from '@/components/ui/OckiInlineStateCard';
import { TabScreenScaffold } from '@/components/ui/TabScreenScaffold';

import { OckiTheme } from '@/constants/OckiTheme';
import { getTaskById } from '@/lib/data/tasks/registry';

import { listRecentResultCards, type ResultCardRow } from '@/lib/db/resultCardRepository';
import { useUserStore } from '@/lib/stores/userStore';
import { OckiFontStyles } from '@/lib/theme/typography';
import { formatTaskStamp, TASK_PACKS, type TaskPack } from '@/lib/tasks/taskPacks';

type Mode = 'packs' | 'completed';

export default function TasksTab() {
  const { t } = useTranslation();
  const router = useRouter();
  const db = useSQLiteContext();
  const unlockedTaskPackIds = useUserStore((s) => s.unlockedTaskPackIds);
  const unlockTaskPackWithGems = useUserStore((s) => s.unlockTaskPackWithGems);
  const [cards, setCards] = useState<ResultCardRow[]>([]);
  const [mode, setMode] = useState<Mode>('packs');

  const refresh = useCallback(async () => {
    const rows = await listRecentResultCards(db, 40);
    setCards(rows);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  const completedRows = useMemo(
    () =>
      cards.map((item) => {
        const task = getTaskById(item.task_id);
        return {
          ...item,
          taskTitle: task?.title ?? item.task_id,
          regionId: task?.region_id ?? 'region_town_ocki',
          npcId: task?.npc_ids?.[0] ?? null,
          variantType: task?.task_variant_type,
        };
      }),
    [cards]
  );

  const tryUnlock = (pack: TaskPack) => {
    const result = unlockTaskPackWithGems(pack.id, pack.cost);
    if (result === 'already') return;
    if (result === 'no_gems') {
      Alert.alert(t('tasks.unlock_fail_title'), t('tasks.unlock_fail_body', { cost: pack.cost }));
      return;
    }
    Alert.alert(t('tasks.unlock_success_title'), t('tasks.unlock_success_body'));
  };

  const onOpenPack = (pack: TaskPack, unlocked: boolean) => {
    router.push({
      pathname: '/task-pack/[packId]' as never,
      params: { packId: pack.id, unlocked: unlocked ? '1' : '0' },
    });
  };

  return (
    <TabScreenScaffold>



      <View style={styles.titleRow}>
        <Text style={styles.title}>{t('tasks.title')}</Text>
        <Pressable style={styles.completedSwitch} onPress={() => setMode(mode === 'packs' ? 'completed' : 'packs')}>
          <Text style={styles.completedSwitchText}>{mode === 'packs' ? t('tasks.completed_list') : t('tasks.tab_packs')}</Text>
        </Pressable>
      </View>


      {mode === 'packs' ? (
        <>
          <View style={styles.stack}>
            {TASK_PACKS.map((pack, index) => {
              const unlocked = unlockedTaskPackIds.includes(pack.id);
              return (
                <TaskPackCard
                  key={pack.id}
                  pack={pack}
                  unlocked={unlocked}
                  index={index}
                  t={(key) => t(key as never)}
                  onTryUnlock={tryUnlock}
                  onOpen={onOpenPack}
                />
              );
            })}
          </View>
        </>
      ) : (
        <View style={styles.stack}>
          {completedRows.length === 0 ? (
            <OckiInlineStateCard
              tone="white"
              icon="reader-outline"
              title={t('tasks.history_empty')}
              body={t('tasks.history_empty_hint')}
            />
          ) : (
            completedRows.map((item, index) => (
              <CompletedTaskCard
                key={item.card_id}
                cardId={item.card_id}
                taskId={item.task_id}
                taskTitle={item.taskTitle}
                regionId={item.regionId}
                npcId={item.npcId}
                variantType={item.variantType}
                createdAt={formatTaskStamp(item.created_at)}
                gradeLabel={t('tasks.row_grade', { grade: item.overall_grade })}
                qualityLabel={
                  typeof item.quality === 'number'
                    ? t('tasks.quality_label', { value: item.quality.toFixed(2) })
                    : undefined
                }
                rewardLabel={
                  typeof item.gems === 'number'
                    ? t('tasks.reward_label', { value: item.gems })
                    : undefined
                }
                index={index}
              />
            ))
          )}
        </View>
      )}
    </TabScreenScaffold>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  title: {
    ...OckiFontStyles.fontTitle,
    fontSize: 30,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },

  completedSwitch: {
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  completedSwitchText: {
    ...OckiFontStyles.fontCartoon,
    fontSize: 15,
    fontWeight: '700',
    color: OckiTheme.color.outlineStrong,
  },


  stack: {
    gap: 14,
    paddingBottom: 14,
  },
});
