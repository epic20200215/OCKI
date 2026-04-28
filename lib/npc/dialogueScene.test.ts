import { describe, expect, test } from 'vitest';

import type { TaskStep } from '@/lib/course/types';
import { buildNpcDialogueScene, consumeNpcGreetingOnce } from '@/lib/npc/dialogueScene';

const triggerStep: TaskStep = {
  step_id: 'B01',
  step_index: 1,
  step_type: 'narrative',
  phase: 'trigger',
  title: '有人来求助了',
  instruction: '我的小宠物不见了。',
};

const handoffStep: TaskStep = {
  step_id: 'E01',
  step_index: 1,
  step_type: 'narrative',
  phase: 'handoff',
  title: '样本派上用场了',
  instruction: '上次整理的样本派上用场了。',
};

describe('dialogueScene', () => {
  test('maps the lost-pet opening to yaya sad portrait', () => {
    const scene = buildNpcDialogueScene({
      attemptId: 'attempt_1',
      taskId: 'task_main_lost_pet_basic',
      npcId: 'npc_yaya',
      step: triggerStep,
    });

    expect(scene?.turns[0]?.expression).toBe('sad');
    expect(scene?.turns[0]?.voiceCue).toEqual({ intent: 'sad' });
  });

  test('default greeting is consumed only once per attempt and npc', () => {
    const scene = buildNpcDialogueScene({
      attemptId: 'attempt_2',
      taskId: 'task_main_orchard_ai_doctor',
      npcId: 'npc_ahe',
      step: handoffStep,
    });

    expect(scene?.turns[0]?.expression).toBe('default');
    expect(scene?.turns[0]?.voiceCue).toEqual({ intent: 'greeting', oncePerTask: true });
    expect(consumeNpcGreetingOnce('attempt_2', 'npc_ahe')).toBe(true);
    expect(consumeNpcGreetingOnce('attempt_2', 'npc_ahe')).toBe(false);
    expect(consumeNpcGreetingOnce('attempt_3', 'npc_ahe')).toBe(true);
  });
});
