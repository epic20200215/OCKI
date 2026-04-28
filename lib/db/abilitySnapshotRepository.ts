import type { SQLiteDatabase } from 'expo-sqlite';

import type { SixAbilities } from '@/lib/domain/rank';

export type AbilitySnapshotRow = {
  snapshot_date: string;
  autonomy: number;
  questioning: number;
  judgment: number;
  creativity: number;
  perception: number;
  collaboration: number;
  is_delayed: number;
};

export async function upsertAbilitySnapshot(
  db: SQLiteDatabase,
  day: string,
  abilities: SixAbilities
): Promise<void> {
  await db.runAsync(
    `INSERT OR REPLACE INTO ability_snapshots
     (snapshot_date, autonomy, questioning, judgment, creativity, perception, collaboration, is_delayed)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
    [
      day,
      abilities.autonomy,
      abilities.questioning,
      abilities.judgment,
      abilities.creativity,
      abilities.perception,
      abilities.collaboration,
    ]
  );
}

export async function listRecentAbilitySnapshots(
  db: SQLiteDatabase,
  limit: number
): Promise<AbilitySnapshotRow[]> {
  return db.getAllAsync<AbilitySnapshotRow>(
    `SELECT snapshot_date, autonomy, questioning, judgment, creativity, perception, collaboration, is_delayed
     FROM ability_snapshots
     ORDER BY snapshot_date DESC
     LIMIT ?`,
    [limit]
  );
}
