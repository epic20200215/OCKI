import type { SQLiteDatabase } from 'expo-sqlite';

export async function insertStreakRepair(
  db: SQLiteDatabase,
  repairedStreak: number,
  cost: number,
  createdAt: string
): Promise<void> {
  await db.runAsync(
    `INSERT INTO streak_repairs (repaired_streak, cost, created_at) VALUES (?, ?, ?)`,
    [repairedStreak, cost, createdAt]
  );
}
