import type { SQLiteDatabase } from 'expo-sqlite';

import type { RailSlot } from '@/lib/tasks/distribution';

export async function replaceTaskRailSlots(
  db: SQLiteDatabase,
  slots: RailSlot[],
  updatedAtIso = new Date().toISOString()
): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM task_rail_slots');
    for (const slot of slots) {
      await db.runAsync(
        `INSERT INTO task_rail_slots (
          slot_id, slot_index, task_id, region_id, source, slot_kind, locked, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          slot.slot_id,
          slot.slot_index,
          slot.task_id,
          slot.region_id,
          slot.source,
          slot.slot_kind,
          slot.locked ? 1 : 0,
          updatedAtIso,
        ]
      );
    }
  });
}

export async function listTaskRailSlots(db: SQLiteDatabase): Promise<RailSlot[]> {
  const rows =
    (await db.getAllAsync<{
      slot_id: string;
      slot_index: number;
      task_id: string;
      region_id: string;
      source: RailSlot['source'];
      slot_kind: RailSlot['slot_kind'];
      locked: number;
    }>(
      `SELECT slot_id, slot_index, task_id, region_id, source, slot_kind, locked
       FROM task_rail_slots
       ORDER BY slot_index ASC`
    )) ?? [];

  return rows.map((row) => ({
    slot_id: row.slot_id,
    slot_index: row.slot_index,
    task_id: row.task_id,
    region_id: row.region_id,
    source: row.source,
    slot_kind: row.slot_kind,
    locked: row.locked !== 0,
  }));
}
