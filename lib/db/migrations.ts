import type { SQLiteDatabase } from 'expo-sqlite';

export const CURRENT_SCHEMA_VERSION = 4;

export const migrations: Record<number, (db: SQLiteDatabase) => Promise<void>> = {
  1: async (db) => {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS task_attempts (
        attempt_id TEXT PRIMARY KEY NOT NULL,
        task_id TEXT NOT NULL,
        status TEXT NOT NULL,
        current_step_index INTEGER NOT NULL DEFAULT 0,
        steps_completed INTEGER NOT NULL DEFAULT 0,
        step_inputs_cache TEXT,
        quality_scores TEXT,
        ethics_phase_done INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        completed_at TEXT
      );
      CREATE TABLE IF NOT EXISTS result_cards (
        card_id TEXT PRIMARY KEY NOT NULL,
        attempt_id TEXT NOT NULL,
        task_id TEXT NOT NULL,
        overall_grade TEXT,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS user_achievements (
        achievement_id TEXT PRIMARY KEY NOT NULL,
        unlocked_at TEXT NOT NULL,
        gems_applied_at TEXT NOT NULL,
        achievement_modal_seen INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS gem_transactions (
        tx_id TEXT PRIMARY KEY NOT NULL,
        amount INTEGER NOT NULL,
        type TEXT NOT NULL,
        source TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS ability_snapshots (
        snapshot_date TEXT PRIMARY KEY NOT NULL,
        autonomy REAL NOT NULL,
        questioning REAL NOT NULL,
        judgment REAL NOT NULL,
        creativity REAL NOT NULL,
        perception REAL NOT NULL,
        collaboration REAL NOT NULL,
        is_delayed INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS weekly_reports (
        week_start TEXT PRIMARY KEY NOT NULL,
        tasks_completed INTEGER NOT NULL,
        highlights TEXT,
        suggestion TEXT,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS npc_feed (
        feed_id TEXT PRIMARY KEY NOT NULL,
        npc_id TEXT NOT NULL,
        type TEXT NOT NULL,
        content_template TEXT NOT NULL,
        template_params TEXT,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS streak_repairs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        repaired_streak INTEGER NOT NULL,
        cost INTEGER NOT NULL,
        created_at TEXT NOT NULL
      );
    `);
  },
  2: async (db) => {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS task_rail_slots (
        slot_id TEXT PRIMARY KEY NOT NULL,
        slot_index INTEGER NOT NULL,
        task_id TEXT NOT NULL,
        region_id TEXT NOT NULL,
        source TEXT NOT NULL,
        slot_kind TEXT NOT NULL,
        locked INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS task_progress_snapshots (
        snapshot_id TEXT PRIMARY KEY NOT NULL,
        task_id TEXT NOT NULL,
        attempt_id TEXT,
        current_step_id TEXT,
        current_step_index INTEGER NOT NULL DEFAULT 0,
        serialized_inputs TEXT,
        status TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS news_feed (
        news_id TEXT PRIMARY KEY NOT NULL,
        category TEXT NOT NULL,
        title TEXT NOT NULL,
        body TEXT NOT NULL,
        task_id TEXT,
        region_id TEXT,
        created_at TEXT NOT NULL,
        read_at TEXT
      );

      CREATE TABLE IF NOT EXISTS npc_threads (
        thread_id TEXT PRIMARY KEY NOT NULL,
        npc_id TEXT NOT NULL,
        title TEXT NOT NULL,
        unlocked_at TEXT NOT NULL,
        last_message_at TEXT,
        unread_count INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS npc_messages (
        message_id TEXT PRIMARY KEY NOT NULL,
        thread_id TEXT NOT NULL,
        npc_id TEXT NOT NULL,
        direction TEXT NOT NULL,
        body TEXT NOT NULL,
        related_task_id TEXT,
        created_at TEXT NOT NULL,
        read_at TEXT
      );
    `);

    await db.execAsync(`
      ALTER TABLE user_achievements ADD COLUMN claim_state TEXT NOT NULL DEFAULT 'claimed';
    `).catch(() => {});
    await db.execAsync(`
      ALTER TABLE user_achievements ADD COLUMN claimed_at TEXT;
    `).catch(() => {});
  },
  3: async (db) => {
    await db.execAsync(`
      ALTER TABLE result_cards ADD COLUMN quality REAL;
    `).catch(() => {});
    await db.execAsync(`
      ALTER TABLE result_cards ADD COLUMN gems INTEGER NOT NULL DEFAULT 0;
    `).catch(() => {});
    await db.execAsync(`
      ALTER TABLE result_cards ADD COLUMN bonus_gems INTEGER NOT NULL DEFAULT 0;
    `).catch(() => {});
    await db.execAsync(`
      ALTER TABLE result_cards ADD COLUMN ability_gain_total REAL NOT NULL DEFAULT 0;
    `).catch(() => {});
    await db.execAsync(`
      ALTER TABLE result_cards ADD COLUMN ability_highlights_json TEXT;
    `).catch(() => {});
    await db.execAsync(`
      ALTER TABLE result_cards ADD COLUMN world_feedback_kind TEXT;
    `).catch(() => {});
    await db.execAsync(`
      ALTER TABLE result_cards ADD COLUMN world_feedback_target TEXT;
    `).catch(() => {});
  },
  4: async (db) => {
    await db.execAsync(`
      ALTER TABLE result_cards ADD COLUMN rank_xp_gain INTEGER NOT NULL DEFAULT 0;
    `).catch(() => {});
  },
};

export async function runMigrations(
  db: SQLiteDatabase,
  storedVersion: number
): Promise<void> {
  let v = storedVersion;
  while (v < CURRENT_SCHEMA_VERSION) {
    const next = v + 1;
    const fn = migrations[next];
    if (fn) await fn(db);
    v = next;
  }
}
