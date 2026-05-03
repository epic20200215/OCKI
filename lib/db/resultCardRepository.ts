import type { SQLiteDatabase } from 'expo-sqlite';

export type ResultCardRow = {
  card_id: string;
  attempt_id: string;
  task_id: string;
  overall_grade: string;
  quality?: number | null;
  gems?: number;
  bonus_gems?: number;
  ability_gain_total?: number;
  rank_xp_gain?: number;
  ability_highlights_json?: string | null;
  world_feedback_kind?: string | null;
  world_feedback_target?: string | null;
  created_at: string;
};

export async function listRecentResultCards(
  db: SQLiteDatabase,
  limit: number
): Promise<ResultCardRow[]> {
  return db.getAllAsync<ResultCardRow>(
    `SELECT card_id, attempt_id, task_id, overall_grade, quality, gems, bonus_gems,
            ability_gain_total, rank_xp_gain, ability_highlights_json, world_feedback_kind,
            world_feedback_target, created_at
     FROM result_cards
     ORDER BY datetime(created_at) DESC
     LIMIT ?`,
    [limit]
  );
}

export async function getResultCardById(
  db: SQLiteDatabase,
  cardId: string
): Promise<ResultCardRow | null> {
  return (
    (await db.getFirstAsync<ResultCardRow>(
      `SELECT card_id, attempt_id, task_id, overall_grade, quality, gems, bonus_gems,
              ability_gain_total, rank_xp_gain, ability_highlights_json, world_feedback_kind,
              world_feedback_target, created_at
       FROM result_cards WHERE card_id = ?`,
      [cardId]
    )) ?? null
  );
}

export async function getLatestResultCardByTaskId(
  db: SQLiteDatabase,
  taskId: string
): Promise<ResultCardRow | null> {
  return (
    (await db.getFirstAsync<ResultCardRow>(
      `SELECT card_id, attempt_id, task_id, overall_grade, quality, gems, bonus_gems,
              ability_gain_total, rank_xp_gain, ability_highlights_json, world_feedback_kind,
              world_feedback_target, created_at
       FROM result_cards
       WHERE task_id = ?
       ORDER BY datetime(created_at) DESC
       LIMIT 1`,
      [taskId]
    )) ?? null
  );
}

export async function insertResultCard(
  db: SQLiteDatabase,
  row: {
    card_id: string;
    attempt_id: string;
    task_id: string;
    overall_grade: string;
    quality?: number;
    gems?: number;
    bonus_gems?: number;
    ability_gain_total?: number;
    rank_xp_gain?: number;
    ability_highlights_json?: string | null;
    world_feedback_kind?: string | null;
    world_feedback_target?: string | null;
    created_at: string;
  }
): Promise<void> {
  await db.runAsync(
    `INSERT INTO result_cards (
       card_id, attempt_id, task_id, overall_grade, quality, gems, bonus_gems,
       ability_gain_total, rank_xp_gain, ability_highlights_json, world_feedback_kind,
       world_feedback_target, created_at
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      row.card_id,
      row.attempt_id,
      row.task_id,
      row.overall_grade,
      row.quality ?? null,
      row.gems ?? 0,
      row.bonus_gems ?? 0,
      row.ability_gain_total ?? 0,
      row.rank_xp_gain ?? 0,
      row.ability_highlights_json ?? null,
      row.world_feedback_kind ?? null,
      row.world_feedback_target ?? null,
      row.created_at,
    ]
  );
}

export async function countResultCardsBetween(
  db: SQLiteDatabase,
  startIso: string,
  endIsoExclusive: string
): Promise<number> {
  const row = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) AS count FROM result_cards WHERE created_at >= ? AND created_at < ?`,
    [startIso, endIsoExclusive]
  );
  return row?.count ?? 0;
}
