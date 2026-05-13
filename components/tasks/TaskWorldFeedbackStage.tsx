import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { NpcDialoguePortrait } from '@/components/art/NpcDialoguePortrait';
import { ScenePanelEntrance, SceneStackItemEntrance } from '@/components/tasks/TaskSceneMotion';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiEvent } from '@/lib/audio/uiEvents';
import { LOST_PET_TASK_UI_ASSETS } from '@/lib/assets/lostPetTaskUiAssets';
import type { TaskCompletionAfterAction } from '@/components/tasks/TaskCompletionPager';

type Props = {
  taskId: string;
  taskTitle: string;
  afterAction?: TaskCompletionAfterAction | null;
  onFinish: () => void;
};

type FeedbackCard = {
  npcId: string;
  name: string;
  title: string;
  body: string;
  expression: 'default' | 'concerned' | 'celebrate' | 'sad';
};

function feedbackCardsForTask(taskId: string, taskTitle: string): FeedbackCard[] {
  if (taskId === 'task_main_lost_pet_basic') {
    return [
      {
        npcId: 'npc_yaya',
        name: '丫丫',
        title: '宠物已经安全回家',
        body: '真的找到了，它现在已经安全回家啦。谢谢你先把线索整理清楚，再带我们去确认。',
        expression: 'celebrate',
      },
      {
        npcId: 'npc_ocki',
        name: 'OCKI',
        title: '你的处理被用上了',
        body: '你不是只做了练习。你用数据清洗、验证和优化，让 AI 工具真的帮上了忙。',
        expression: 'celebrate',
      },
      {
        npcId: 'npc_milo',
        name: '米洛',
        title: '委托档案已归档',
        body: '我会把这次记录放进奥奇镇的委托档案，之后大家会更清楚怎么求助。',
        expression: 'default',
      },
    ];
  }

  return [
    {
      npcId: 'npc_ocki',
      name: 'OCKI',
      title: '世界反馈已记录',
      body: `《${taskTitle}》的处理结果已经写入本轮世界反馈，后续委托会继续承接这次成果。`,
      expression: 'default',
    },
  ];
}

export function TaskWorldFeedbackStage({ taskId, taskTitle, afterAction, onFinish }: Props) {
  const cards = feedbackCardsForTask(taskId, taskTitle);

  useEffect(() => {
    void playUiEvent('world_feedback');
  }, [taskId]);

  return (
    <View style={styles.wrap}>
      <ScenePanelEntrance motionCue="celebrate">
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons name="mail-open-outline" size={24} color={OckiTheme.color.outlineStrong} />
          </View>
          <View style={styles.heroTextWrap}>
            <Text style={styles.kicker}>世界反馈</Text>
            <Text style={styles.title}>你的处理有了回响</Text>
          </View>
        </View>
      </ScenePanelEntrance>

      {taskId === 'task_main_lost_pet_basic' ? (
        <ScenePanelEntrance motionCue="celebrate" triggerKey={1}>
          <Image
            source={LOST_PET_TASK_UI_ASSETS['world-feedback-message-art']}
            style={styles.feedbackArt}
            resizeMode="contain"
          />
        </ScenePanelEntrance>
      ) : null}

      <View style={styles.cardList}>
        {cards.map((card, index) => (
          <SceneStackItemEntrance key={`${card.npcId}-${index}`} delayMs={index * 80} triggerKey={index}>
            <View style={styles.feedbackCard}>
              <View style={styles.portraitFrame}>
                <NpcDialoguePortrait npcId={card.npcId} expression={card.expression} width={72} height={92} />
              </View>
              <View style={styles.messageBody}>
                <Text style={styles.nameLine}>{card.name}</Text>
                <Text style={styles.messageTitle}>{card.title}</Text>
                <Text style={styles.messageText}>{card.body}</Text>
              </View>
            </View>
          </SceneStackItemEntrance>
        ))}
      </View>

      {afterAction ? (
        <Pressable style={styles.afterAction} onPress={afterAction.onPress}>
          <Ionicons name="arrow-forward-circle-outline" size={20} color={OckiTheme.color.outlineStrong} />
          <Text style={styles.afterActionText}>{afterAction.label}</Text>
        </Pressable>
      ) : null}
      <PrimaryButton title="回到首页" onPress={onFinish} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    gap: 14,
    paddingTop: 4,
  },
  hero: {
    minHeight: 82,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF3B6',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTextWrap: {
    flex: 1,
    gap: 2,
  },
  kicker: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '900',
    color: '#2F7D54',
  },
  title: {
    fontSize: 23,
    lineHeight: 28,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  cardList: {
    gap: 10,
  },
  feedbackArt: {
    width: '100%',
    height: 132,
  },
  feedbackCard: {
    minHeight: 116,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFDF8',
    padding: 10,
  },
  portraitFrame: {
    width: 78,
    height: 96,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#EAF7FF',
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  messageBody: {
    flex: 1,
    gap: 3,
  },
  nameLine: {
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '900',
    color: '#2F7D54',
  },
  messageTitle: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  messageText: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '800',
    color: '#5B412D',
  },
  afterAction: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#EAF7FF',
    paddingHorizontal: 12,
  },
  afterActionText: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
});
