import type { SQLiteDatabase } from 'expo-sqlite';

import { achievementsToUnlockByMetrics, type AchievementDef, type AchievementMetrics } from '@/lib/achievements/catalog';
import { getAchievement, unlockAchievement } from '@/lib/db/achievementRepository';

/** Call after task completion when metrics are already updated in store. */
export async function syncAchievementUnlocksByMetrics(
  db: SQLiteDatabase,
  metrics: AchievementMetrics
): Promise<AchievementDef[]> {
  const newlyUnlocked: AchievementDef[] = [];
  const now = new Date().toISOString();
  for (const a of achievementsToUnlockByMetrics(metrics)) {
    if (await getAchievement(db, a.id)) continue;
    await unlockAchievement(db, a.id, now);
    newlyUnlocked.push(a);
  }
  return newlyUnlocked;
}
