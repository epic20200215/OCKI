import type { RewardsConfig } from '@/lib/config/configManager';

export function mainTaskGems(rewards: RewardsConfig): number {
  return Math.round(rewards.SUB_TASK_GEM_BASE * rewards.MAIN_TASK_REWARD_MULTIPLIER);
}

export function streakMilestoneGems(
  rewards: RewardsConfig,
  previousStreak: number,
  nextStreak: number
): number {
  if (nextStreak <= previousStreak) return 0;
  return rewards.STREAK_MILESTONE_REWARDS[String(nextStreak) as keyof typeof rewards.STREAK_MILESTONE_REWARDS] ?? 0;
}

export function refreshCost(sequence: number[], refreshCount: number): number {
  if (refreshCount < 0 || refreshCount >= sequence.length) {
    return sequence[sequence.length - 1] ?? 0;
  }
  return sequence[refreshCount] ?? 0;
}

