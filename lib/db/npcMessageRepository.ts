import type { SQLiteDatabase } from 'expo-sqlite';

export type NpcMessage = {
  message_id: string;
  thread_id: string;
  npc_id: string;
  direction: 'inbound' | 'outbound';
  body: string;
  related_task_id?: string | null;
  created_at: string;
  read_at?: string | null;
};

export async function insertNpcMessage(
  db: SQLiteDatabase,
  message: NpcMessage
): Promise<void> {
  await db.runAsync(
    `INSERT OR REPLACE INTO npc_messages (
      message_id, thread_id, npc_id, direction, body, related_task_id, created_at, read_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      message.message_id,
      message.thread_id,
      message.npc_id,
      message.direction,
      message.body,
      message.related_task_id ?? null,
      message.created_at,
      message.read_at ?? null,
    ]
  );
}

export async function listNpcMessagesByThread(
  db: SQLiteDatabase,
  threadId: string
): Promise<NpcMessage[]> {
  return (
    (await db.getAllAsync<NpcMessage>(
      `SELECT message_id, thread_id, npc_id, direction, body, related_task_id, created_at, read_at
       FROM npc_messages
       WHERE thread_id = ?
       ORDER BY datetime(created_at) ASC`,
      [threadId]
    )) ?? []
  );
}

export async function listLatestNpcMessagesByThread(
  db: SQLiteDatabase
): Promise<NpcMessage[]> {
  return (
    (await db.getAllAsync<NpcMessage>(
      `SELECT m.message_id, m.thread_id, m.npc_id, m.direction, m.body, m.related_task_id, m.created_at, m.read_at
       FROM npc_messages m
       INNER JOIN (
         SELECT thread_id, MAX(datetime(created_at)) AS last_created_at
         FROM npc_messages
         GROUP BY thread_id
       ) latest
         ON latest.thread_id = m.thread_id
        AND datetime(m.created_at) = latest.last_created_at
       ORDER BY datetime(m.created_at) DESC`
    )) ?? []
  );
}

export async function markNpcMessagesRead(
  db: SQLiteDatabase,
  threadId: string,
  readAt: string
): Promise<void> {
  await db.runAsync(
    `UPDATE npc_messages
     SET read_at = COALESCE(read_at, ?)
     WHERE thread_id = ?
       AND direction = 'inbound'`,
    [readAt, threadId]
  );
}
