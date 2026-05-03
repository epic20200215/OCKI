import type { AchievementIconId } from '@/components/ui/SecondBatchIcon';
import type { RewardsConfig } from '@/lib/config/configManager';

export type AchievementRarity = keyof RewardsConfig['ACHIEVEMENT_REWARDS_BY_RARITY'];

export type AchievementMetricType =
  | 'total_tasks'
  | 'region_tasks'
  | 'rank_step'
  | 'login_days'
  | 'streak_days'
  | 'six_abilities_total';

export type AchievementCriterion = {
  metric: AchievementMetricType;
  threshold: number;
  regionId?: string;
};

export type AchievementMetrics = {
  totalTasks: number;
  regionTaskCounts: Record<string, number>;
  rankStep: number;
  loginDays: number;
  streakDays: number;
  sixAbilitiesTotal: number;
};

export type AchievementDef = {
  id: string;
  titleKey: string;
  descKey: string;
  rarity: AchievementRarity;
  iconId: AchievementIconId;
  rewardGems?: number;
  criteria: AchievementCriterion[];
};

const by = (metric: AchievementMetricType, threshold: number, regionId?: string): AchievementCriterion => ({ metric, threshold, regionId });

export const ACHIEVEMENT_DEFS: AchievementDef[] = [
  { id: 'ach_tasks_1', titleKey: 'achievements.tasks_1_title', descKey: 'achievements.tasks_1_desc', rarity: 'common', iconId: 'ach_tasks_1', criteria: [by('total_tasks', 1)] },
  { id: 'ach_tasks_20', titleKey: 'achievements.tasks_20_title', descKey: 'achievements.tasks_20_desc', rarity: 'uncommon', iconId: 'ach_tasks_20', criteria: [by('total_tasks', 20)] },
  { id: 'ach_region_town_10', titleKey: 'achievements.region_town_10_title', descKey: 'achievements.region_town_10_desc', rarity: 'common', iconId: 'ach_region_town_10', criteria: [by('region_tasks', 10, 'town')] },
  { id: 'ach_region_beach_10', titleKey: 'achievements.region_beach_10_title', descKey: 'achievements.region_beach_10_desc', rarity: 'uncommon', iconId: 'ach_region_beach_10', criteria: [by('region_tasks', 10, 'beach')] },
  { id: 'ach_rank_1', titleKey: 'achievements.rank_1_title', descKey: 'achievements.rank_1_desc', rarity: 'common', iconId: 'ach_rank_1', criteria: [by('rank_step', 1)] },
  { id: 'ach_rank_8', titleKey: 'achievements.rank_8_title', descKey: 'achievements.rank_8_desc', rarity: 'rare', iconId: 'ach_rank_8', criteria: [by('rank_step', 8)] },
  { id: 'ach_login_7', titleKey: 'achievements.login_7_title', descKey: 'achievements.login_7_desc', rarity: 'common', iconId: 'ach_login_7', criteria: [by('login_days', 7)] },
  { id: 'ach_login_30', titleKey: 'achievements.login_30_title', descKey: 'achievements.login_30_desc', rarity: 'rare', iconId: 'ach_login_30', criteria: [by('login_days', 30)] },
  { id: 'ach_streak_7', titleKey: 'achievements.streak_7_title', descKey: 'achievements.streak_7_desc', rarity: 'uncommon', iconId: 'ach_streak_7', criteria: [by('streak_days', 7)] },
  { id: 'ach_streak_21', titleKey: 'achievements.streak_21_title', descKey: 'achievements.streak_21_desc', rarity: 'epic', iconId: 'ach_streak_21', criteria: [by('streak_days', 21)] },
  { id: 'ach_six_total_90', titleKey: 'achievements.six_total_90_title', descKey: 'achievements.six_total_90_desc', rarity: 'uncommon', iconId: 'ach_six_total_90', criteria: [by('six_abilities_total', 90)] },
  { id: 'ach_six_total_180', titleKey: 'achievements.six_total_180_title', descKey: 'achievements.six_total_180_desc', rarity: 'legendary', iconId: 'ach_six_total_180', criteria: [by('six_abilities_total', 180)] },
];

function metricValue(metrics: AchievementMetrics, c: AchievementCriterion): number {
  if (c.metric === 'total_tasks') return metrics.totalTasks;
  if (c.metric === 'region_tasks') return metrics.regionTaskCounts[c.regionId ?? ''] ?? 0;
  if (c.metric === 'rank_step') return metrics.rankStep;
  if (c.metric === 'login_days') return metrics.loginDays;
  if (c.metric === 'streak_days') return metrics.streakDays;
  return metrics.sixAbilitiesTotal;
}

export function achievementProgress(def: AchievementDef, metrics: AchievementMetrics): { unlocked: boolean; ratio: number; current: number; target: number } {
  const criterion = def.criteria[0];
  if (!criterion) return { unlocked: false, ratio: 0, current: 0, target: 1 };
  const current = metricValue(metrics, criterion);
  const target = Math.max(1, criterion.threshold);
  const ratio = Math.max(0, Math.min(1, current / target));
  return { unlocked: current >= target, ratio, current, target };
}

export function isAchievementUnlockedByMetrics(def: AchievementDef, metrics: AchievementMetrics): boolean {
  return def.criteria.every((c) => metricValue(metrics, c) >= c.threshold);
}

export function achievementsToUnlockByMetrics(metrics: AchievementMetrics): AchievementDef[] {
  return ACHIEVEMENT_DEFS.filter((a) => isAchievementUnlockedByMetrics(a, metrics));
}

export function achievementsToUnlockForCount(completed: number): AchievementDef[] {
  return achievementsToUnlockByMetrics({
    totalTasks: completed,
    regionTaskCounts: {},
    rankStep: 0,
    loginDays: 0,
    streakDays: 0,
    sixAbilitiesTotal: 0,
  });
}

export function achievementRewardGems(def: AchievementDef, rewards: RewardsConfig): number {
  if (typeof def.rewardGems === 'number') return def.rewardGems;
  return rewards.ACHIEVEMENT_REWARDS_BY_RARITY[def.rarity] ?? 0;
}
