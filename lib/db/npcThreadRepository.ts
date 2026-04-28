import type { SQLiteDatabase } from 'expo-sqlite';

export type NpcThread = {
  thread_id: string;
  npc_id: string;
  title: string;
  unlocked_at: string;
  last_message_at?: string | null;
  unread_count: number;
};

export async function upsertNpcThread(
  db: SQLiteDatabase,
  thread: NpcThread
): Promise<void> {
  await db.runAsync(
    `INSERT OR REPLACE INTO npc_threads (
      thread_id, npc_id, title, unlocked_at, last_message_at, unread_count
    ) VALUES (?, ?, ?, ?, ?, ?)`,
    [
      thread.thread_id,
      thread.npc_id,
      thread.title,
      thread.unlocked_at,
      thread.last_message_at ?? null,
      thread.unread_count,
    ]
  );
}

export async function listNpcThreads(db: SQLiteDatabase): Promise<NpcThread[]> {
  return (
    (await db.getAllAsync<NpcThread>(
      `SELECT thread_id, npc_id, title, unlocked_at, last_message_at, unread_count
       FROM npc_threads
       ORDER BY datetime(COALESCE(last_message_at, unlocked_at)) DESC`
    )) ?? []
  );
}

export async function getNpcThreadById(
  db: SQLiteDatabase,
  threadId: string
): Promise<NpcThread | null> {
  return (
    (await db.getFirstAsync<NpcThread>(
      `SELECT thread_id, npc_id, title, unlocked_at, last_message_at, unread_count
       FROM npc_threads
       WHERE thread_id = ?
       LIMIT 1`,
      [threadId]
    )) ?? null
  );
}

export async function markNpcThreadRead(
  db: SQLiteDatabase,
  threadId: string
): Promise<void> {
  await db.runAsync(
    `UPDATE npc_threads
     SET unread_count = 0
     WHERE thread_id = ?`,
    [threadId]
  );
}
