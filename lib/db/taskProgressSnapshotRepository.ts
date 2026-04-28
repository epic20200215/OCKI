import type { SQLiteDatabase } from 'expo-sqlite';

import type { AttemptState } from '@/lib/course/types';

export type TaskProgressSnapshotRow = {
  snapshot_id: string;
  task_id: string;
  attempt_id: string | null;
  current_step_id: string | null;
  current_step_index: number;
  serialized_inputs: string | null;
  status: string;
  updated_at: string;
};

type SerializedAttemptPayload = {
  inputs: Record<string, unknown>;
  iterationCount: number;
  ethicsPhaseDone: boolean;
};

function serializeAttempt(attempt: AttemptState): string {
  const payload: SerializedAttemptPayload = {
    inputs: attempt.inputs,
    iterationCount: attempt.iterationCount,
    ethicsPhaseDone: attempt.ethicsPhaseDone,
  };
  return JSON.stringify(payload);
}

function deserializeAttempt(raw: string | null): SerializedAttemptPayload {
  if (!raw) {
    return {
      inputs: {},
      iterationCount: 0,
      ethicsPhaseDone: false,
    };
  }

  try {
    const parsed = JSON.parse(raw) as Partial<SerializedAttemptPayload>;
    return {
      inputs:
        typeof parsed.inputs === 'object' && parsed.inputs !== null
          ? (parsed.inputs as Record<string, unknown>)
          : {},
      iterationCount:
        typeof parsed.iterationCount === 'number' ? parsed.iterationCount : 0,
      ethicsPhaseDone: parsed.ethicsPhaseDone === true,
    };
  } catch {
    return {
      inputs: {},
      iterationCount: 0,
      ethicsPhaseDone: false,
    };
  }
}

export function snapshotRowToAttempt(row: TaskProgressSnapshotRow): AttemptState {
  const payload = deserializeAttempt(row.serialized_inputs);
  return {
    attemptId: row.attempt_id ?? row.snapshot_id,
    taskId: row.task_id,
    currentStepIndex: row.current_step_index,
    inputs: payload.inputs,
    iterationCount: payload.iterationCount,
    ethicsPhaseDone: payload.ethicsPhaseDone,
  };
}

export async function getLatestInProgressTaskProgressSnapshot(
  db: SQLiteDatabase,
  taskId: string
): Promise<TaskProgressSnapshotRow | null> {
  return (
    (await db.getFirstAsync<TaskProgressSnapshotRow>(
      `SELECT snapshot_id AS snapshot_id,
              task_id AS task_id,
              attempt_id AS attempt_id,
              current_step_id AS current_step_id,
              current_step_index AS current_step_index,
              serialized_inputs AS serialized_inputs,
              status AS status,
              updated_at AS updated_at
       FROM task_progress_snapshots
       WHERE task_id = ? AND status = 'in_progress'
       ORDER BY datetime(updated_at) DESC
       LIMIT 1`,
      [taskId]
    )) ?? null
  );
}

export async function upsertTaskProgressSnapshot(
  db: SQLiteDatabase,
  attempt: AttemptState,
  currentStepId: string | null,
  updatedAtIso: string,
  status: 'in_progress' | 'completed' = 'in_progress'
): Promise<void> {
  await db.runAsync(
    `INSERT OR REPLACE INTO task_progress_snapshots (
       snapshot_id,
       task_id,
       attempt_id,
       current_step_id,
       current_step_index,
       serialized_inputs,
       status,
       updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      attempt.attemptId,
      attempt.taskId,
      attempt.attemptId,
      currentStepId,
      attempt.currentStepIndex,
      serializeAttempt(attempt),
      status,
      updatedAtIso,
    ]
  );
}

export async function completeTaskProgressSnapshot(
  db: SQLiteDatabase,
  attempt: AttemptState,
  completedAtIso: string
): Promise<void> {
  await upsertTaskProgressSnapshot(
    db,
    attempt,
    null,
    completedAtIso,
    'completed'
  );
}
