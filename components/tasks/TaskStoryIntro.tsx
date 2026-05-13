import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { NpcDialoguePortrait } from '@/components/art/NpcDialoguePortrait';
import { ScenePanelEntrance } from '@/components/tasks/TaskSceneMotion';
import { TaskEvidenceInbox } from '@/components/tasks/TaskEvidenceInbox';
import { OckiTheme } from '@/constants/OckiTheme';
import { playTaskDialogueVoice } from '@/lib/audio/taskDialogueVoice';
import type { TaskStep } from '@/lib/course/types';
import type { NpcDialogueScene } from '@/lib/npc/dialogueScene';

type IntroMode = 'npc_call' | 'npc_arrival' | 'ocki_briefing';

function resolveIntroMode(step: TaskStep): IntroMode {
  if (step.presentation?.shell === 'incoming_call') return 'npc_call';
  if (step.presentation?.focus_npc_id === 'npc_ocki') return 'ocki_briefing';
  return 'npc_arrival';
}

function firstNpcTurn(scene: NpcDialogueScene | null) {
  return scene?.turns.find((turn) => turn.speaker === 'npc' && turn.npcId) ?? null;
}

export function TaskStoryIntro({
  step,
  dialogueScene,
  onAcceptCall,
  triggerKey = 0,
}: {
  step: TaskStep;
  dialogueScene: NpcDialogueScene | null;
  onAcceptCall?: () => void;
  triggerKey?: number;
}) {
  const mode = resolveIntroMode(step);
  const turn = firstNpcTurn(dialogueScene);

  if (mode === 'npc_call' && step.interaction_payload) {
    return (
      <TaskEvidenceInbox
        onAccept={() => {
          if (dialogueScene && turn) {
            void playTaskDialogueVoice(dialogueScene.taskId, turn.id);
          }
          onAcceptCall?.();
        }}
        payload={step.interaction_payload}
        triggerKey={triggerKey}
      />
    );
  }

  return (
    <ScenePanelEntrance triggerKey={triggerKey}>
      <View style={styles.card}>
        <View style={styles.iconWrap}>
          {turn?.npcId ? (
            <NpcDialoguePortrait
              npcId={turn.npcId}
              expression={turn.expression ?? 'default'}
              width={44}
              height={58}
            />
          ) : (
            <Ionicons name="chatbubble-ellipses-outline" size={24} color={OckiTheme.color.outlineStrong} />
          )}
        </View>
        <View style={styles.textWrap}>
          <Text style={styles.kicker}>
            {mode === 'ocki_briefing' ? 'OCKI 说明' : '现场委托'}
          </Text>
          <Text style={styles.title} numberOfLines={1}>
            {step.title}
          </Text>
          <Text style={styles.body} numberOfLines={2}>
            {step.instruction}
          </Text>
        </View>
      </View>
    </ScenePanelEntrance>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFDF8',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  iconWrap: {
    width: 50,
    height: 58,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#EAF7FF',
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  textWrap: {
    flex: 1,
    gap: 2,
  },
  kicker: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '900',
    color: '#2F7D54',
  },
  title: {
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  body: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    color: '#5B412D',
  },
});
