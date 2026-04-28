import type { SQLiteDatabase } from 'expo-sqlite';

import type { AttemptState } from '@/lib/course/types';

export type TaskAttemptRow = {
  attempt_id: string;
  task_id: string;
  status: string;
  current_step_index: number;
  step_inputs_cache: string | null;
  ethics_phase_done: number;
  created_at: string;
  completed_at: string | null;
};

type CachedPayload = {
  inputs: Record<string, unknown>;
  iterationCount: number;
};

function serializeCache(a: AttemptState): string {
  const payload: CachedPayload = {
    inputs: a.inputs,
    iterationCount: a.iterationCount,
  };
  return JSON.stringify(payload);
}

function deserializeCache(raw: string | null): CachedPayload {
  if (!raw) return { inputs: {}, iterationCount: 0 };
  try {
    const p = JSON.parse(raw) as Partial<CachedPayload>;
    return {
      inputs: typeof p.inputs === 'object' && p.inputs !== null ? (p.inputs as Record<string, unknown>) : {},
      iterationCount: typeof p.iterationCount === 'number' ? p.iterationCount : 0,
    };
  } catch {
    return { inputs: {}, iterationCount: 0 };
  }
}

export function rowToAttempt(row: TaskAttemptRow): AttemptState {
  const { inputs, iterationCount } = deserializeCache(row.step_inputs_cache);
  return {
    attemptId: row.attempt_id,
    taskId: row.task_id,
    currentStepIndex: row.current_step_index,
    inputs,
    iterationCount,
    ethicsPhaseDone: row.ethics_phase_done !== 0,
  };
}

export async function getLatestInProgressAttempt(
  db: SQLiteDatabase,
  taskId: string
): Promise<TaskAttemptRow | null> {
  return (
    (await db.getFirstAsync<TaskAttemptRow>(
      `SELECT attempt_id AS attempt_id, task_id AS task_id, status AS status,
              current_step_index AS current_step_index, step_inputs_cache AS step_inputs_cache,
              ethics_phase_done AS ethics_phase_done, created_at AS created_at, completed_at AS completed_at
       FROM task_attempts
       WHERE task_id = ? AND status = 'in_progress'
       ORDER BY datetime(created_at) DESC
       LIMIT 1`,
      [taskId]
    )) ?? null
  );
}

export async function insertInProgressAttempt(
  db: SQLiteDatabase,
  attempt: AttemptState,
  createdAtIso: string
): Promise<void> {
  await db.runAsync(
    `INSERT INTO task_attempts (
       attempt_id, task_id, status, current_step_index, steps_completed,
       step_inputs_cache, ethics_phase_done, created_at, completed_at
     ) VALUES (?, ?, 'in_progress', ?, 0, ?, ?, ?, NULL)`,
    [
      attempt.attemptId,
      attempt.taskId,
      attempt.currentStepIndex,
      serializeCache(attempt),
      attempt.ethicsPhaseDone ? 1 : 0,
      createdAtIso,
    ]
  );
}

export async function updateAttemptProgress(db: SQLiteDatabase, attempt: AttemptState): Promise<void> {
  await db.runAsync(
    `UPDATE task_attempts
     SET current_step_index = ?, step_inputs_cache = ?, ethics_phase_done = ?, steps_completed = ?
     WHERE attempt_id = ?`,
    [
      attempt.currentStepIndex,
      serializeCache(attempt),
      attempt.ethicsPhaseDone ? 1 : 0,
      attempt.iterationCount,
      attempt.attemptId,
    ]
  );
}

export async function completeAttempt(db: SQLiteDatabase, attemptId: string): Promise<void> {
  await db.runAsync(
    `UPDATE task_attempts SET status = 'completed', completed_at = ? WHERE attempt_id = ?`,
    [new Date().toISOString(), attemptId]
  );
}
