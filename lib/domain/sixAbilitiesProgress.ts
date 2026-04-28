import type { RewardsConfig } from '@/lib/config/configManager';
import type { SixAbilities } from '@/lib/domain/rank';

export const DEFAULT_SIX_ABILITIES: SixAbilities = {
  autonomy: 2,
  questioning: 2,
  judgment: 2,
  creativity: 2,
  perception: 2,
  collaboration: 2,
};

/** Small bump after each completed task; scaled by main vs sub and config base. */
export function bumpSixAfterTask(
  current: SixAbilities,
  role: 'main' | 'sub',
  rewards: RewardsConfig
): SixAbilities {
  const mult = role === 'main' ? rewards.MAIN_TASK_REWARD_MULTIPLIER : 1;
  const inc = rewards.SUB_TASK_ABILITY_BASE * 0.06 * mult;
  const keys: (keyof SixAbilities)[] = [
    'autonomy',
    'questioning',
    'judgment',
    'creativity',
    'perception',
    'collaboration',
  ];
  const next: SixAbilities = { ...current };
  for (const k of keys) {
    next[k] = Math.round((next[k] + inc) * 100) / 100;
  }

  return next;
}
