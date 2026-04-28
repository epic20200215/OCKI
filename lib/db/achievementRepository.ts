import type { SQLiteDatabase } from 'expo-sqlite';

export type AchievementClaimState = 'unlocked_unclaimed' | 'claimed';

export type AchievementRow = {
  achievement_id: string;
  unlocked_at: string;
  gems_applied_at: string;
  achievement_modal_seen: number;
  claim_state: AchievementClaimState;
  claimed_at: string | null;
};

export async function listAchievements(db: SQLiteDatabase): Promise<AchievementRow[]> {
  return db.getAllAsync<AchievementRow>(
    `SELECT achievement_id, unlocked_at, gems_applied_at, achievement_modal_seen, claim_state, claimed_at
     FROM user_achievements
     ORDER BY datetime(unlocked_at) DESC`
  );
}

export async function listUnclaimedAchievements(
  db: SQLiteDatabase
): Promise<AchievementRow[]> {
  return db.getAllAsync<AchievementRow>(
    `SELECT achievement_id, unlocked_at, gems_applied_at, achievement_modal_seen, claim_state, claimed_at
     FROM user_achievements
     WHERE claim_state = 'unlocked_unclaimed'
     ORDER BY datetime(unlocked_at) DESC`
  );
}

export async function countUnclaimedAchievements(db: SQLiteDatabase): Promise<number> {
  const row = await db.getFirstAsync<{ total: number }>(
    `SELECT COUNT(*) AS total
     FROM user_achievements
     WHERE claim_state = 'unlocked_unclaimed'`
  );
  return row?.total ?? 0;
}

export async function getAchievement(
  db: SQLiteDatabase,
  id: string
): Promise<AchievementRow | null> {
  return (
    (await db.getFirstAsync<AchievementRow>(
      `SELECT achievement_id, unlocked_at, gems_applied_at, achievement_modal_seen, claim_state, claimed_at
       FROM user_achievements
       WHERE achievement_id = ?`,
      [id]
    )) ?? null
  );
}

export async function unlockAchievement(
  db: SQLiteDatabase,
  achievementId: string,
  unlockedAt: string
): Promise<void> {
  await db.runAsync(
    `INSERT OR IGNORE INTO user_achievements
     (achievement_id, unlocked_at, gems_applied_at, achievement_modal_seen, claim_state, claimed_at)
     VALUES (?, ?, '', 0, 'unlocked_unclaimed', NULL)`,
    [achievementId, unlockedAt]
  );
}

export async function markAchievementModalSeen(
  db: SQLiteDatabase,
  achievementId: string
): Promise<void> {
  await db.runAsync(
    `UPDATE user_achievements
     SET achievement_modal_seen = 1
     WHERE achievement_id = ?`,
    [achievementId]
  );
}

export async function claimAchievement(
  db: SQLiteDatabase,
  achievementId: string,
  claimedAt: string
): Promise<void> {
  await db.runAsync(
    `UPDATE user_achievements
     SET claim_state = 'claimed',
         claimed_at = ?,
         gems_applied_at = CASE
           WHEN gems_applied_at = '' THEN ?
           ELSE gems_applied_at
         END
     WHERE achievement_id = ?
       AND claim_state = 'unlocked_unclaimed'`,
    [claimedAt, claimedAt, achievementId]
  );
}
