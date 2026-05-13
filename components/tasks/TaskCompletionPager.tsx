import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { ScenePanelEntrance } from '@/components/tasks/TaskSceneMotion';
import { OckiCard } from '@/components/ui/OckiCard';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiEvent } from '@/lib/audio/uiEvents';
import {
  DEFAULT_KNOWLEDGE_CARDS,
  KNOWLEDGE_CARDS_BY_TASK,
} from '@/lib/tasks/completionContent';
import { OckiFontStyles } from '@/lib/theme/typography';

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

type PagerPage =
  | {
      page_id: string;
      kind: 'complete' | 'rank';
      title: string;
      body: string;
      tone: 'yellow' | 'mint' | 'lavender' | 'warm' | 'white' | 'blue';
    }
  | {
      page_id: string;
      kind: 'knowledge';
      title: string;
      body: string;
      tone: 'lavender' | 'warm';
    }
  | {
      page_id: string;
      kind: 'rating';
      title: string;
      body: string;
      tone: 'white';
    };

const RATING_TAGS = ['题材很喜欢', '题材不喜欢', '太难了', '太简单了', '难度正合适'];
const TAG_CONFLICTS: Record<string, string[]> = {
  题材很喜欢: ['题材不喜欢'],
  题材不喜欢: ['题材很喜欢'],
  太难了: ['太简单了', '难度正合适'],
  太简单了: ['太难了', '难度正合适'],
  难度正合适: ['太难了', '太简单了'],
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
  const [rating, setRating] = useState(3);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const starTranslateY = useRef(new Animated.Value(-160)).current;
  const starScale = useRef(new Animated.Value(0.45)).current;
  const rankOpacity = useRef(new Animated.Value(1)).current;
  const newRankTranslateX = useRef(new Animated.Value(160)).current;
  const sparkOpacity = useRef(new Animated.Value(0)).current;

  const pages = useMemo<PagerPage[]>(() => {
    const knowledgeCards = KNOWLEDGE_CARDS_BY_TASK[taskId] ?? DEFAULT_KNOWLEDGE_CARDS;
    return [
      {
        page_id: 'complete',
        kind: 'complete',
        title: '任务完成',
        body: `${summary.title}\n咪咪已经安全找回。\n获得 +${summary.rankXpGain} 段位积分。`,
        tone: 'yellow',
      },
      {
        page_id: 'rank_xp',
        kind: 'rank',
        title: '段位成长',
        body: `段位积分 +${summary.rankXpGain}\n积分会推动星级成长，星级满后触发段位提升。`,
        tone: 'mint',
      },
      ...knowledgeCards.map((text, knowledgeIndex) => ({
        page_id: `knowledge_${knowledgeIndex}`,
        kind: 'knowledge' as const,
        title: `AI知识点 ${knowledgeIndex + 1}`,
        body: text,
        tone: (knowledgeIndex % 2 === 0 ? 'lavender' : 'warm') as 'lavender' | 'warm',
      })),
      {
        page_id: 'user_rating',
        kind: 'rating',
        title: '评价本次委托',
        body: '你的评价会帮助后续任务做得更好。',
        tone: 'white',
      },
    ];
  }, [summary.rankXpGain, summary.title, taskId]);

  const page = pages[index]!;
  const isLast = index === pages.length - 1;

  useEffect(() => {
    if (page.kind !== 'rank') return;
    starTranslateY.setValue(-160);
    starScale.setValue(0.45);
    rankOpacity.setValue(1);
    newRankTranslateX.setValue(160);
    sparkOpacity.setValue(0);
    Animated.sequence([
      Animated.parallel([
        Animated.timing(starTranslateY, {
          toValue: 0,
          duration: 460,
          useNativeDriver: true,
        }),
        Animated.spring(starScale, {
          toValue: 1.2,
          friction: 4,
          tension: 160,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(sparkOpacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(rankOpacity, {
          toValue: 0.2,
          duration: 360,
          useNativeDriver: true,
        }),
        Animated.spring(newRankTranslateX, {
          toValue: 0,
          friction: 6,
          tension: 110,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [newRankTranslateX, page.kind, rankOpacity, sparkOpacity, starScale, starTranslateY]);

  const toggleTag = (tag: string) => {
    setSelectedTags((current) => {
      if (current.includes(tag)) return current.filter((item) => item !== tag);
      const conflicts = TAG_CONFLICTS[tag] ?? [];
      return [...current.filter((item) => !conflicts.includes(item)), tag];
    });
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.progressRow}>
        {pages.map((item, pageIndex) => (
          <View key={item.page_id} style={[styles.dot, pageIndex <= index && styles.dotOn]} />
        ))}
      </View>
      <ScenePanelEntrance motionCue="pop" triggerKey={index}>
        <OckiCard tone={page.tone} style={styles.card}>
          <Text style={styles.kicker}>
            {index + 1} / {pages.length}
          </Text>
          <Text style={styles.title}>{page.title}</Text>
          <Text style={styles.body}>{page.body}</Text>
          {page.kind === 'rank' ? (
            <View style={styles.rankStage}>
              <Animated.Text
                style={[
                  styles.starCrash,
                  { transform: [{ translateY: starTranslateY }, { scale: starScale }] },
                ]}>
                ★
              </Animated.Text>
              <Animated.Text style={[styles.sparkText, { opacity: sparkOpacity }]}>✦ ✦ ✦</Animated.Text>
              <View style={styles.rankNameRow}>
                <Animated.Text style={[styles.rankOldName, { opacity: rankOpacity }]}>当前段位</Animated.Text>
                <Animated.Text
                  style={[
                    styles.rankNewName,
                    { transform: [{ translateX: newRankTranslateX }] },
                  ]}>
                  新星级进度
                </Animated.Text>
              </View>
            </View>
          ) : null}
          {page.kind === 'rating' ? (
            <View style={styles.ratingPanel}>
              <View style={styles.ratingRow}>
                {Array.from({ length: 10 }, (_, unitIndex) => {
                  const value = (unitIndex + 1) / 2;
                  const active = value <= rating;
                  return (
                    <Pressable
                      key={value}
                      style={[styles.ratingUnit, active && styles.ratingUnitOn]}
                      onPress={() => setRating(value)}>
                      <Text style={styles.ratingUnitText}>{value % 1 === 0 ? '★' : '½'}</Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={styles.ratingValue}>{rating.toFixed(1)} / 5</Text>
              <View style={styles.tagWrap}>
                {RATING_TAGS.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <Pressable
                      key={tag}
                      style={[styles.tagChip, active && styles.tagChipOn]}
                      onPress={() => toggleTag(tag)}>
                      <Text style={styles.tagText}>{tag}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}
        </OckiCard>
      </ScenePanelEntrance>
      {isLast && afterAction ? (
        <PrimaryButton title={afterAction.label} tone="outline" onPress={afterAction.onPress} />
      ) : null}
      <PrimaryButton
        title={isLast ? '完成' : '下一步'}
        onPress={() => {
          void playUiEvent(isLast ? 'task_complete' : 'news_reveal');
          if (isLast) {
            onFinish();
          } else {
            setIndex((value) => value + 1);
          }
        }}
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
    minHeight: 300,
    justifyContent: 'center',
    gap: 10,
  },
  kicker: {
    ...OckiFontStyles.fontCartoon,
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  title: {
    ...OckiFontStyles.fontStory,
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
  rankStage: {
    minHeight: 116,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  starCrash: {
    fontSize: 48,
    lineHeight: 54,
    color: '#FFC222',
    textShadowColor: '#7D5125',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 2,
  },
  sparkText: {
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '900',
    color: '#FF7A34',
  },
  rankNameRow: {
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    overflow: 'hidden',
  },
  rankOldName: {
    fontSize: 15,
    fontWeight: '900',
    color: OckiTheme.color.textSecondary,
  },
  rankNewName: {
    fontSize: 18,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  ratingPanel: {
    gap: 10,
  },
  ratingRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  ratingUnit: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingUnitOn: {
    backgroundColor: '#FFC222',
  },
  ratingUnitText: {
    fontSize: 14,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  ratingValue: {
    fontSize: 14,
    fontWeight: '900',
    color: OckiTheme.color.textSecondary,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagChip: {
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  tagChipOn: {
    backgroundColor: '#8EDFA8',
  },
  tagText: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
});
