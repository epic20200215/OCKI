import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SQLiteDatabase } from 'expo-sqlite';

import { CURRENT_SCHEMA_VERSION, runMigrations } from '@/lib/db/migrations';
import { seedNpcFeedIfEmpty } from '@/lib/db/seedContent';

const VERSION_KEY = 'DB_SCHEMA_VERSION';
const INIT_TIMEOUT_MS = 25_000;

export async function initDatabase(db: SQLiteDatabase): Promise<void> {
  const work = async () => {
    const raw = await AsyncStorage.getItem(VERSION_KEY);
    const parsed = raw != null ? parseInt(raw, 10) : 0;
    const stored = Number.isNaN(parsed) ? 0 : parsed;
    await runMigrations(db, stored);
    await seedNpcFeedIfEmpty(db);
    await AsyncStorage.setItem(VERSION_KEY, String(CURRENT_SCHEMA_VERSION));
  };

  await Promise.race([
    work(),
    new Promise<never>((_, rej) => {
      setTimeout(() => rej(new Error(`initDatabase exceeded ${INIT_TIMEOUT_MS}ms`)), INIT_TIMEOUT_MS);
    }),
  ]);
}

export { CURRENT_SCHEMA_VERSION };
