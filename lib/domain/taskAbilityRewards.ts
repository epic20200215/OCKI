import { abilityGain, type SixAbilities } from '@/lib/domain/rank';
import type { AbilityKey, AbilityRewardWeights, TaskDefinition } from '@/lib/course/types';

const ABILITY_KEYS: AbilityKey[] = [
  'autonomy',
  'questioning',
  'judgment',
  'creativity',
  'perception',
  'collaboration',
];

export type StructuredAbilityRewardResult = {
  totalGain: number;
  distributedGains: Record<AbilityKey, number>;
  nextAbilities: SixAbilities;
  highlightAbilityKeys: AbilityKey[];
};

function normalizeWeights(weights?: AbilityRewardWeights): AbilityRewardWeights {
  if (!weights) {
    return {
      autonomy: 1 / 6,
      questioning: 1 / 6,
      judgment: 1 / 6,
      creativity: 1 / 6,
      perception: 1 / 6,
      collaboration: 1 / 6,
    };
  }
  const total = ABILITY_KEYS.reduce((sum, key) => sum + (weights[key] ?? 0), 0);
  if (total <= 0) {
    return {
      autonomy: 1 / 6,
      questioning: 1 / 6,
      judgment: 1 / 6,
      creativity: 1 / 6,
      perception: 1 / 6,
      collaboration: 1 / 6,
    };
  }
  return {
    autonomy: (weights.autonomy ?? 0) / total,
    questioning: (weights.questioning ?? 0) / total,
    judgment: (weights.judgment ?? 0) / total,
    creativity: (weights.creativity ?? 0) / total,
    perception: (weights.perception ?? 0) / total,
    collaboration: (weights.collaboration ?? 0) / total,
  };
}

export function buildStructuredAbilityRewards(
  current: SixAbilities,
  task: TaskDefinition,
  qualityWeight: number,
  iterationBonus: number
): StructuredAbilityRewardResult {
  const baseScore = task.base_score ?? (task.task_variant_type === 'mainline' ? 3 : 2);
  const weights = normalizeWeights(task.ability_reward_weights);
  const rawGain = abilityGain(baseScore, qualityWeight, iterationBonus);
  const totalGain = Math.max(1, Math.round(rawGain));

  const exactGains = ABILITY_KEYS.map((key) => ({
    key,
    exact: totalGain * weights[key],
  }));
  const distributedGains = Object.fromEntries(
    ABILITY_KEYS.map((key) => [key, 0])
  ) as Record<AbilityKey, number>;

  let allocated = 0;
  for (const item of exactGains) {
    const base = Math.floor(item.exact);
    distributedGains[item.key] = base;
    allocated += base;
  }

  const remainder = totalGain - allocated;
  if (remainder > 0) {
    const ranked = [...exactGains].sort((a, b) => {
      const fracDiff = b.exact - Math.floor(b.exact) - (a.exact - Math.floor(a.exact));
      if (Math.abs(fracDiff) > 1e-9) return fracDiff > 0 ? 1 : -1;
      return weights[b.key] - weights[a.key];
    });
    for (let index = 0; index < remainder; index += 1) {
      const target = ranked[index % ranked.length];
      distributedGains[target.key] += 1;
    }
  }

  const nextAbilities: SixAbilities = { ...current };
  for (const key of ABILITY_KEYS) {
    nextAbilities[key] = current[key] + distributedGains[key];
  }

  const highlightAbilityKeys = [...ABILITY_KEYS]
    .sort((a, b) => weights[b] - weights[a])
    .slice(0, 3);

  return {
    totalGain,
    distributedGains,
    nextAbilities,
    highlightAbilityKeys,
  };
}
