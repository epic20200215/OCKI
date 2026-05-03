import AsyncStorage from '@react-native-async-storage/async-storage';
import { openDatabaseAsync } from 'expo-sqlite';

import { getOckiDatabaseName } from '@/lib/db/databaseName';
import { seedNpcFeedIfEmpty } from '@/lib/db/seedContent';

const RESET_TABLES = [
  'task_attempts',
  'task_rail_slots',
  'task_progress_snapshots',
  'result_cards',
  'user_achievements',
  'gem_transactions',
  'ability_snapshots',
  'weekly_reports',
  'news_feed',
  'npc_feed',
  'npc_threads',
  'npc_messages',
  'streak_repairs',
] as const;

const STORAGE_KEYS = [
  'DB_SCHEMA_VERSION',
  'ocki-user-profile',
  'ocki-energy',
  'ocki_last_trusted_wall_ms',
  'ocki_remote_config_cache_v1',
  'ocki_analytics_queue_v1',
] as const;

export async function resetLocalAppData(): Promise<void> {
  const db = await openDatabaseAsync(getOckiDatabaseName());
  const resetSql = [
    ...RESET_TABLES.map((table) => `DELETE FROM ${table};`),
    `DELETE FROM sqlite_sequence WHERE name = 'streak_repairs';`,
  ].join('\n');
  await db.execAsync(resetSql);
  await seedNpcFeedIfEmpty(db);
  await AsyncStorage.multiRemove([...STORAGE_KEYS]);
}
