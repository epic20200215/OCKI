import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SQLiteDatabase } from 'expo-sqlite';

import { CURRENT_SCHEMA_VERSION, runMigrations } from '@/lib/db/migrations';
import { seedNpcFeedIfEmpty } from '@/lib/db/seedContent';

const VERSION_KEY = 'DB_SCHEMA_VERSION';
const INIT_TIMEOUT_MS = 25_000;

function getVersionKey(db: SQLiteDatabase) {
  return `${VERSION_KEY}:${db.databasePath}`;
}

export async function initDatabase(db: SQLiteDatabase): Promise<void> {
  const work = async () => {
    const isEphemeralDatabase = db.databasePath === ':memory:';
    const versionKey = getVersionKey(db);
    const raw = isEphemeralDatabase ? null : await AsyncStorage.getItem(versionKey);
    const shouldReadLegacyVersion = !isEphemeralDatabase && (db.databasePath === 'ocki.db' || db.databasePath.endsWith('/ocki.db'));
    const legacyRaw = shouldReadLegacyVersion ? await AsyncStorage.getItem(VERSION_KEY) : null;
    const parsed = raw != null ? parseInt(raw, 10) : 0;
    const legacyParsed = legacyRaw != null ? parseInt(legacyRaw, 10) : 0;
    const stored = Number.isNaN(parsed) ? 0 : parsed;
    const legacyStored = Number.isNaN(legacyParsed) ? 0 : legacyParsed;
    const storedVersion = stored > 0 ? stored : legacyStored;
    await runMigrations(db, storedVersion);
    await seedNpcFeedIfEmpty(db);
    if (!isEphemeralDatabase) {
      await AsyncStorage.setItem(versionKey, String(CURRENT_SCHEMA_VERSION));
    }
  };

  await Promise.race([
    work(),
    new Promise<never>((_, rej) => {
      setTimeout(() => rej(new Error(`initDatabase exceeded ${INIT_TIMEOUT_MS}ms`)), INIT_TIMEOUT_MS);
    }),
  ]);
}

export { CURRENT_SCHEMA_VERSION };
