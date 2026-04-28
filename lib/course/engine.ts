import type { AttemptState, TaskDefinition, TaskStep } from '@/lib/course/types';

export function getCurrentStep(task: TaskDefinition, attempt: AttemptState): TaskStep | undefined {
  return task.steps.find((s) => s.step_index === attempt.currentStepIndex);
}

/**
 * Advance linearly; iteration_choice handled by caller (may jump indices).
 * Ethics (phase ethics) only on first pass: when leaving validate phase toward iterate, skip if ethicsPhaseDone.
 */
export function nextStepIndex(
  task: TaskDefinition,
  attempt: AttemptState,
  choseIterate: boolean,
  targetPhase?: string
): number {
  const ordered = [...task.steps].sort((a, b) => a.step_index - b.step_index);
  const idx = ordered.findIndex((s) => s.step_index === attempt.currentStepIndex);
  if (idx < 0) return attempt.currentStepIndex;
  if (choseIterate && attempt.iterationCount > 0 && attempt.ethicsPhaseDone) {
    const collect = ordered.find((s) => s.phase === (targetPhase ?? 'collect'));
    if (collect) return collect.step_index;
  }
  const next = ordered[idx + 1];
  return next ? next.step_index : attempt.currentStepIndex;
}

export function markEthicsDone(attempt: AttemptState): AttemptState {
  return { ...attempt, ethicsPhaseDone: true };
}

export function bumpIteration(attempt: AttemptState): AttemptState {
  return { ...attempt, iterationCount: attempt.iterationCount + 1 };
}
