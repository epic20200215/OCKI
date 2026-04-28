import type { SQLiteDatabase } from 'expo-sqlite';

export type NpcFeedRow = {
  feed_id: string;
  npc_id: string;
  type: string;
  content_template: string;
  template_params: string | null;
  created_at: string;
};

export async function countNpcFeed(db: SQLiteDatabase): Promise<number> {
  const row = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM npc_feed');
  return row?.c ?? 0;
}

export async function listNpcFeed(db: SQLiteDatabase, limit: number): Promise<NpcFeedRow[]> {
  return db.getAllAsync<NpcFeedRow>(
    `SELECT feed_id, npc_id, type, content_template, template_params, created_at
     FROM npc_feed
     ORDER BY datetime(created_at) DESC
     LIMIT ?`,
    [limit]
  );
}

export async function insertNpcFeedRow(
  db: SQLiteDatabase,
  row: Omit<NpcFeedRow, 'template_params'> & { template_params?: string | null }
): Promise<void> {
  await db.runAsync(
    `INSERT OR IGNORE INTO npc_feed (feed_id, npc_id, type, content_template, template_params, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      row.feed_id,
      row.npc_id,
      row.type,
      row.content_template,
      row.template_params ?? null,
      row.created_at,
    ]
  );
}
