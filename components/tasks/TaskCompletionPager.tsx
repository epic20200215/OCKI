import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { OckiTheme } from '@/constants/OckiTheme';
import {
  DEFAULT_KNOWLEDGE_CARDS,
  KNOWLEDGE_CARDS_BY_TASK,
} from '@/lib/tasks/completionContent';

export type TaskCompletionSummary = {
  title: string;
  grade: string;
  quality: number;
  gems: number;
  bonusGems: number;
  rankXpGain: number;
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
  const [index, setIndex] = useState(0);
  const pages = useMemo<PagerPage[]>(() => {
    const knowledgeCards = KNOWLEDGE_CARDS_BY_TASK[taskId] ?? DEFAULT_KNOWLEDGE_CARDS;
    return [
      {
        page_id: 'rating',
        title: '任务评价',
        body: `本次委托获得 ${toStars(summary.quality)}\n可靠度 ${summary.quality.toFixed(2)}，成果可以发布。`,
        tone: 'yellow',
      },
      {
        page_id: 'rank_xp',
        title: '段位 EXP',
        body: `+${summary.rankXpGain} EXP\nEXP 会提升星级，星级满后就能升段位。`,
        tone: 'mint',
      },
      {
        page_id: 'result_card',
        title: '成果卡',
        body: `《${summary.title}》已经归档。\n你完成了一次真实的 AI 建模委托。`,
        tone: 'white',
      },
      ...knowledgeCards.map((text, knowledgeIndex) => ({
        page_id: `knowledge_${knowledgeIndex}`,
        title: `知识卡 ${knowledgeIndex + 1}`,
        body: text,
        tone: (knowledgeIndex % 2 === 0 ? 'lavender' : 'warm') as PagerPage['tone'],
      })),
      {
        page_id: 'npc_reply',
        title: '丫丫的回信',
        body: '谢谢你！这次你不是只帮我找宠物，你还教会了工具怎样更可靠地判断线索。',
        tone: 'blue',
      },
    ];
  }, [summary.quality, summary.rankXpGain, summary.title, taskId]);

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
        title={isLast ? '完成' : '下一步'}
        onPress={() => (isLast ? onFinish() : setIndex((value) => value + 1))}
      />
    </View>
  );
}

function toStars(quality: number) {
  const stars = Math.max(1, Math.min(5, Math.round(quality * 5)));
  return `${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}`;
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
    minHeight: 260,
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
    fontSize: 16,
    lineHeight: 25,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
});
