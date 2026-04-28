import type { SQLiteDatabase } from 'expo-sqlite';

import { countNpcFeed, insertNpcFeedRow } from '@/lib/db/npcFeedRepository';

/** Deterministic demo NPC lines — replace with CMS later. */
export async function seedNpcFeedIfEmpty(db: SQLiteDatabase): Promise<void> {
  if ((await countNpcFeed(db)) > 0) return;
  const now = new Date().toISOString();
  const rows = [
    {
      feed_id: 'seed_feed_1',
      npc_id: 'npc_octi',
      type: 'tip',
      content_template: 'feed_octi_tip',
      created_at: now,
    },
    {
      feed_id: 'seed_feed_2',
      npc_id: 'npc_mayor',
      type: 'cheer',
      content_template: 'feed_mayor_cheer',
      created_at: now,
    },
    {
      feed_id: 'seed_feed_3',
      npc_id: 'npc_shell',
      type: 'fact',
      content_template: 'feed_shell_fact',
      created_at: now,
    },
  ];
  for (const r of rows) {
    await insertNpcFeedRow(db, r);
  }
}
