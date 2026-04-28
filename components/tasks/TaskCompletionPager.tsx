import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { OckiTheme } from '@/constants/OckiTheme';
import {
  ABILITY_LABELS,
  DEFAULT_KNOWLEDGE_CARDS,
  KNOWLEDGE_CARDS_BY_TASK,
} from '@/lib/tasks/completionContent';

export type TaskCompletionSummary = {
  title: string;
  grade: string;
  quality: number;
  gems: number;
  bonusGems: number;
  abilityGainTotal: number;
  abilityHighlights: { abilityKey: string; gain: number }[];
};

export type TaskCompletionAfterAction = {
  label: string;
  onPress: () => void;
};

type PagerPage = {
  page_id: string;
  title: string;
  body: string;
  tone: 'yellow' | 'mint' | 'lavender' | 'warm' | 'white' | 'blue';
};

export function TaskCompletionPager({
  taskId,
  summary,
  afterAction,
  onFinish,
}: {
  taskId: string;
  summary: TaskCompletionSummary;
  afterAction?: TaskCompletionAfterAction | null;
  onFinish: () => void;
}) {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const pages = useMemo<PagerPage[]>(() => {
    const knowledgeCards = KNOWLEDGE_CARDS_BY_TASK[taskId] ?? DEFAULT_KNOWLEDGE_CARDS;
    return [
      {
        page_id: 'summary',
        title: t('taskResult.pager_complete_title'),
        body: t('taskResult.pager_complete_body', {
          title: summary.title,
          abilityGainTotal: summary.abilityGainTotal,
          highlightSummary: summary.abilityHighlights.length
            ? summary.abilityHighlights
                .map(
                  (item) =>
                    `${ABILITY_LABELS[item.abilityKey] ?? item.abilityKey} +${item.gain}`
                )
                .join('、')
            : t('taskResult.pager_highlight_none'),
        }),
        tone: 'yellow',
      },
      {
        page_id: 'score',
        title: t('taskResult.pager_score_title'),
        body: t('taskResult.pager_score_body', {
          grade: summary.grade,
          quality: summary.quality.toFixed(2),
          gems: summary.gems,
          bonusText:
            summary.bonusGems > 0
              ? t('taskResult.pager_bonus_text', { value: summary.bonusGems })
              : '',
        }),
        tone: 'mint',
      },
      ...knowledgeCards.map((text, knowledgeIndex) => ({
        page_id: `knowledge_${knowledgeIndex}`,
        title: t('taskResult.pager_knowledge_title', { index: knowledgeIndex + 1 }),
        body: text,
        tone: (knowledgeIndex % 2 === 0 ? 'lavender' : 'warm') as PagerPage['tone'],
      })),
    ];
  }, [
    t,
    summary.abilityGainTotal,
    summary.abilityHighlights,
    summary.bonusGems,
    summary.gems,
    summary.grade,
    summary.quality,
    summary.title,
    taskId,
  ]);

  const page = pages[index]!;
  const isLast = index === pages.length - 1;

  return (
    <View style={styles.wrap}>
      <View style={styles.progressRow}>
        {pages.map((item, pageIndex) => (
          <View key={item.page_id} style={[styles.dot, pageIndex <= index && styles.dotOn]} />
        ))}
      </View>
      <OckiCard tone={page.tone} style={styles.card}>
        <Text style={styles.kicker}>
          {index + 1} / {pages.length}
        </Text>
        <Text style={styles.title}>{page.title}</Text>
        <Text style={styles.body}>{page.body}</Text>
      </OckiCard>
      {isLast && afterAction ? (
        <PrimaryButton title={afterAction.label} tone="outline" onPress={afterAction.onPress} />
      ) : null}
      <PrimaryButton
        title={isLast ? t('taskResult.collect') : t('taskResult.next')}
        onPress={() => (isLast ? onFinish() : setIndex((value) => value + 1))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 14,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
  },
  dotOn: {
    backgroundColor: OckiTheme.color.surfaceYellow,
  },
  card: {
    minHeight: 220,
    justifyContent: 'center',
    gap: 10,
  },
  kicker: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '700',
    color: OckiTheme.color.outlineStrong,
  },
});
