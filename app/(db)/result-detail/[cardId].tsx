import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { TaskIllustration } from '@/components/art/TaskIllustration';
import { OckiCard } from '@/components/ui/OckiCard';
import { OckiInlineStateCard } from '@/components/ui/OckiInlineStateCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenScaffold } from '@/components/ui/ScreenScaffold';
import { SubPageHeader } from '@/components/ui/SubPageHeader';
import { OckiTheme } from '@/constants/OckiTheme';
import { getTaskByIdOrFallback } from '@/lib/data/tasks/registry';
import { getResultCardById, type ResultCardRow } from '@/lib/db/resultCardRepository';
import { getRegionLabel } from '@/lib/regions/regionPresentation';
import {
  DEFAULT_KNOWLEDGE_CARDS,
  KNOWLEDGE_CARDS_BY_TASK,
} from '@/lib/tasks/completionContent';
import { OckiFontStyles } from '@/lib/theme/typography';


function gradeTone(grade: string): 'yellow' | 'mint' | 'lavender' | 'warm' {
  if (grade === 'A') return 'yellow';
  if (grade === 'B') return 'mint';
  if (grade === 'C') return 'lavender';
  return 'warm';
}


function formatResultTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

function taskVariantLabel(variantType: string | undefined) {
  if (variantType === 'mainline') return 'resultDetail.variant_mainline';
  if (variantType === 'daily') return 'resultDetail.variant_daily';
  if (variantType === 'probe') return 'resultDetail.variant_probe';
  if (variantType === 'onboarding') return 'resultDetail.variant_onboarding';
  return 'resultDetail.variant_other';
}

export default function ResultDetailScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const db = useSQLiteContext();
  const { cardId } = useLocalSearchParams<{ cardId: string }>();
  const id = Array.isArray(cardId) ? cardId[0] : cardId;
  const [row, setRow] = useState<ResultCardRow | null | undefined>(undefined);

  useEffect(() => {
    if (!id) {
      setRow(null);
      return;
    }
    let alive = true;
    void (async () => {
      const found = await getResultCardById(db, id);
      if (alive) setRow(found ?? null);
    })();
    return () => {
      alive = false;
    };
  }, [db, id]);

  const task = useMemo(() => (row ? getTaskByIdOrFallback(row.task_id) : null), [row]);
  const knowledgeCards = useMemo(
    () => (task ? KNOWLEDGE_CARDS_BY_TASK[task.task_id] ?? DEFAULT_KNOWLEDGE_CARDS : []),
    [task]
  );

  const openWorldFeedback = () => {
    if (!row?.world_feedback_kind) return;
    if (row.world_feedback_kind === 'world_map') {
      router.push('/world-map');
      return;
    }
    if (row.world_feedback_kind === 'thread' && row.world_feedback_target) {
      router.push({
        pathname: '/npc-thread/[threadId]' as never,
        params: { threadId: row.world_feedback_target },
      });
    }
  };

  if (row === undefined) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <ScreenScaffold scroll={false}>
          <SubPageHeader title={t('resultDetail.title')} />
          <View style={styles.loadingWrap}>
            <ActivityIndicator />
          </View>
        </ScreenScaffold>
      </>
    );
  }

  if (!row || !task) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <ScreenScaffold scroll={false}>
          <SubPageHeader title={t('resultDetail.title')} />
          <View style={styles.loadingWrap}>
            <OckiInlineStateCard
              tone="white"
              icon="document-text-outline"
              title={t('resultDetail.missing')}>
              <PrimaryButton title={t('resultDetail.back')} onPress={() => router.back()} />
            </OckiInlineStateCard>
          </View>
        </ScreenScaffold>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenScaffold scroll>
        <SubPageHeader title={t('resultDetail.title')} />

        <OckiCard tone={gradeTone(row.overall_grade)} style={styles.heroCard}>
          <Text style={styles.heroBadge}>{t('resultDetail.hero_badge')}</Text>
          <TaskIllustration
            taskId={task.task_id}
            title={task.title}
            regionId={task.region_id}
            npcId={task.npc_ids?.[0] ?? null}
            variantType={task.task_variant_type}
          />
          <Text style={styles.heroTitle}>{task.title}</Text>
          <Text style={styles.heroMeta}>{formatResultTime(row.created_at)}</Text>
          <View style={styles.heroPillRow}>
            <View style={styles.gradePill}>
              <Text style={styles.gradePillText}>
                {t('tasks.row_grade', { grade: row.overall_grade })}
              </Text>
            </View>
            {typeof row.quality === 'number' ? (
              <View style={styles.gradePill}>
                <Text style={styles.gradePillText}>
                  {t('resultDetail.spark_label', { value: row.quality.toFixed(2) })}
                </Text>
              </View>
            ) : null}
          </View>
        </OckiCard>

        <OckiCard tone="white" style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>{t('resultDetail.summary_title_full')}</Text>
          <View style={styles.metaGrid}>
            <View style={styles.metaBox}>
              <Text style={styles.metaLabel}>任务评价</Text>
              <Text style={styles.metaValue}>{row.overall_grade}</Text>
            </View>
            <View style={styles.metaBox}>
              <Text style={styles.metaLabel}>段位 EXP</Text>
              <Text style={styles.metaValue}>+{row.rank_xp_gain ?? 0}</Text>
            </View>
            <View style={styles.metaBox}>
              <Text style={styles.metaLabel}>晶币</Text>
              <Text style={styles.metaValue}>+{row.gems ?? 0}</Text>
            </View>
          </View>
          <Text style={styles.summaryBody}>{t('resultDetail.summary_body')}</Text>
        </OckiCard>

        <OckiCard tone="mint" style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>成果说明</Text>
          <Text style={styles.sectionBody}>这张成果卡记录了你完成的 AI 委托、评价和段位 EXP。六大能力奖励已从本轮结算中移除。</Text>
        </OckiCard>

        <OckiCard tone="lavender" style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{t('resultDetail.section_knowledge')}</Text>
          <View style={styles.knowledgeList}>
            {knowledgeCards.map((text, index) => (
              <View key={`${task.task_id}_${index}`} style={styles.knowledgeRow}>
                <Text style={styles.knowledgeIndex}>{index + 1}</Text>
                <Text style={styles.knowledgeText}>{text}</Text>
              </View>
            ))}
          </View>
        </OckiCard>

        <OckiCard tone="warm" style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{t('resultDetail.section_info')}</Text>
          <View style={styles.infoList}>
            <Text style={styles.infoText}>{t('resultDetail.info_task_id', { value: task.task_id })}</Text>
            <Text style={styles.infoText}>{t('resultDetail.info_region', { value: getRegionLabel(task.region_id) })}</Text>
            <Text style={styles.infoText}>{t('resultDetail.info_variant', { value: t(taskVariantLabel(task.task_variant_type)) })}</Text>
          </View>
        </OckiCard>

        {row.world_feedback_kind ? (
          <PrimaryButton
            title={
              row.world_feedback_kind === 'world_map'
                ? t('resultDetail.feedback_map')
                : t('resultDetail.feedback_thread')
            }
            onPress={openWorldFeedback}
          />
        ) : null}
        <PrimaryButton
          title={t('resultDetail.back')}
          tone="outline"
          onPress={() => router.back()}
        />
      </ScreenScaffold>
    </>
  );
}

const styles = StyleSheet.create({
  loadingWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyCard: {
    gap: 12,
    width: '100%',
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
    textAlign: 'center',
  },
  heroCard: {
    marginBottom: 16,
    gap: 10,
  },
  heroBadge: {
    ...OckiFontStyles.fontCartoon,
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  heroTitle: {
    ...OckiFontStyles.fontTitle,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  heroMeta: {
    fontSize: 13,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  heroPillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  gradePill: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  gradePillText: {
    ...OckiFontStyles.fontTitle,
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  summaryCard: {
    marginBottom: 16,
    gap: 12,
  },
  summaryTitle: {
    ...OckiFontStyles.fontStory,
    fontSize: 22,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  summaryBody: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  metaGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  metaBox: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  metaLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
  },
  metaValue: {
    ...OckiFontStyles.fontTitle,
    marginTop: 6,
    fontSize: 18,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  sectionCard: {
    marginBottom: 14,
    gap: 10,
  },
  sectionTitle: {
    ...OckiFontStyles.fontStory,
    fontSize: 22,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  sectionBody: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  highlightList: {
    gap: 10,
  },
  highlightPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  highlightIcon: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  knowledgeList: {
    gap: 10,
  },
  knowledgeRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  knowledgeIndex: {
    ...OckiFontStyles.fontCartoon,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 18,
    fontSize: 11,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
    overflow: 'hidden',
  },
  knowledgeText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  infoList: {
    gap: 6,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
});
