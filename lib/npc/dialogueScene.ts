import type { TaskDialogueTurn, TaskStep } from '@/lib/course/types';
import type { NpcVoiceIntent } from '@/lib/audio/npcVoice';
import { getNpcProfile } from '@/lib/npc/npcProfiles';

export type NpcDialogueExpression = 'default' | 'concerned' | 'celebrate' | 'sad';

export type DialogueSpeaker = 'npc' | 'player';

export type DialogueVoiceCue = {
  intent: NpcVoiceIntent;
  oncePerTask?: boolean;
};

export type DialogueTurn = {
  id: string;
  speaker: DialogueSpeaker;
  text: string;
  npcId?: string;
  displayName?: string;
  expression?: NpcDialogueExpression;
  voiceCue?: DialogueVoiceCue | null;
};

export type NpcDialogueScene = {
  sceneId: string;
  attemptId: string;
  taskId: string;
  stepId: string;
  title: string;
  npcId: string;
  turns: DialogueTurn[];
};

const DEFAULT_EXPRESSION_BY_PHASE: Record<string, NpcDialogueExpression> = {
  trigger: 'default',
  handoff: 'default',
  collect: 'concerned',
  clean: 'concerned',
  group: 'concerned',
  label: 'concerned',
  strategy: 'concerned',
  decide: 'concerned',
  generate: 'concerned',
  quality_check: 'concerned',
  rework_clean: 'concerned',
  validate: 'concerned',
  review: 'celebrate',
  result: 'celebrate',
  iterate: 'celebrate',
  wrap: 'celebrate',
};

const SPECIAL_STEP_EXPRESSIONS: Record<string, NpcDialogueExpression> = {
  'task_main_lost_pet_basic:B01': 'sad',
  'task_main_lost_pet_basic:B11': 'celebrate',
};

const greetedTaskAttempts = new Set<string>();

export function consumeNpcGreetingOnce(attemptId: string, npcId: string) {
  const key = `${attemptId}:${npcId}:greeting`;
  if (greetedTaskAttempts.has(key)) {
    return false;
  }
  greetedTaskAttempts.add(key);
  return true;
}

function resolveDialogueExpression(taskId: string, step: TaskStep): NpcDialogueExpression {
  const stepId = step.step_id ?? `step_${step.step_index}`;
  const special = SPECIAL_STEP_EXPRESSIONS[`${taskId}:${stepId}`];
  if (special) return special;
  return DEFAULT_EXPRESSION_BY_PHASE[step.phase] ?? 'default';
}

function resolveVoiceCue(expression: NpcDialogueExpression): DialogueVoiceCue | null {
  if (expression === 'default') {
    return { intent: 'greeting', oncePerTask: true };
  }
  if (expression === 'concerned') {
    return { intent: 'thinking' };
  }
  if (expression === 'celebrate') {
    return { intent: 'celebrate' };
  }
  if (expression === 'sad') {
    return { intent: 'sad' };
  }
  return null;
}

function explicitVoiceCue(turn: TaskDialogueTurn): DialogueVoiceCue | null {
  if (!turn.voice_intent) return null;
  return {
    intent: turn.voice_intent,
    oncePerTask: turn.voice_once_per_task ?? false,
  };
}

function buildFallbackNpcLines(step: TaskStep): string[] {
  if (step.step_type === 'narrative' || step.step_type === 'review') {
    return [step.instruction];
  }
  return [];
}

export function buildNpcDialogueScene({
  attemptId,
  taskId,
  npcId,
  step,
  lines,
}: {
  attemptId: string;
  taskId: string;
  npcId: string;
  step: TaskStep | undefined;
  lines?: string[];
}): NpcDialogueScene | null {
  if (!step) return null;

  const explicitTurns = step.dialogue_turns?.filter((turn) => turn.text.trim().length > 0) ?? [];
  const candidateLines = (lines?.length ? lines : undefined) ?? [
    ...(step.npc_guidance ?? []),
    ...buildFallbackNpcLines(step),
  ];
  const normalizedLines = candidateLines.map((line) => line.trim()).filter(Boolean);
  if (!normalizedLines.length && !explicitTurns.length) return null;

  const expression = resolveDialogueExpression(taskId, step);
  const stepId = step.step_id ?? `step_${step.step_index}`;
  const turns: DialogueTurn[] = explicitTurns.length
    ? explicitTurns.map((turn, index) => {
        const turnNpcId = turn.speaker === 'npc' ? turn.npc_id ?? npcId : undefined;
        const profile = turnNpcId ? getNpcProfile(turnNpcId) : null;
        const turnExpression = turn.expression ?? expression;
        return {
          id: `${stepId}:${turn.speaker}:${index}`,
          speaker: turn.speaker,
          text: turn.text.trim(),
          npcId: turnNpcId,
          displayName: profile?.displayName,
          expression: turn.speaker === 'npc' ? turnExpression : undefined,
          voiceCue:
            turn.speaker === 'npc'
              ? explicitVoiceCue(turn) ?? resolveVoiceCue(turnExpression)
              : null,
        };
      })
    : normalizedLines.map((text, index) => {
        const profile = getNpcProfile(npcId);
        return {
          id: `${stepId}:npc:${index}`,
          speaker: 'npc',
          text,
          npcId,
          displayName: profile.displayName,
          expression,
          voiceCue: index === 0 ? resolveVoiceCue(expression) : null,
        };
      });

  return {
    sceneId: `${attemptId}:${stepId}:${expression}`,
    attemptId,
    taskId,
    stepId,
    title: step.title,
    npcId,
    turns,
  };
}
