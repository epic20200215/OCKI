import type { SQLiteDatabase } from 'expo-sqlite';

export type NewsFeedItem = {
  news_id: string;
  category: string;
  title: string;
  body: string;
  task_id?: string | null;
  region_id?: string | null;
  created_at: string;
  read_at?: string | null;
};

export async function insertNewsFeedItem(
  db: SQLiteDatabase,
  item: NewsFeedItem
): Promise<void> {
  await db.runAsync(
    `INSERT OR REPLACE INTO news_feed (
      news_id, category, title, body, task_id, region_id, created_at, read_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      item.news_id,
      item.category,
      item.title,
      item.body,
      item.task_id ?? null,
      item.region_id ?? null,
      item.created_at,
      item.read_at ?? null,
    ]
  );
}

export async function listLatestNewsFeedItems(
  db: SQLiteDatabase,
  limit = 20
): Promise<NewsFeedItem[]> {
  return (
    (await db.getAllAsync<NewsFeedItem>(
      `SELECT news_id, category, title, body, task_id, region_id, created_at, read_at
       FROM news_feed
       ORDER BY datetime(created_at) DESC, news_id DESC
       LIMIT ?`,
      [limit]
    )) ?? []
  );
}

export async function countUnreadNewsFeedItems(
  db: SQLiteDatabase
): Promise<number> {
  const row = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) AS count
     FROM news_feed
     WHERE read_at IS NULL`
  );
  return row?.count ?? 0;
}

export async function markAllNewsFeedItemsRead(
  db: SQLiteDatabase,
  readAt = new Date().toISOString()
): Promise<void> {
  await db.runAsync(
    `UPDATE news_feed
     SET read_at = COALESCE(read_at, ?)
     WHERE read_at IS NULL`,
    [readAt]
  );
}
