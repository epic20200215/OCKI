import { describe, expect, it } from 'vitest';

import { buildStructuredAbilityRewards } from '@/lib/domain/taskAbilityRewards';
import type { TaskDefinition } from '@/lib/course/types';
import { DEFAULT_SIX_ABILITIES } from '@/lib/domain/sixAbilitiesProgress';

describe('structured task ability rewards', () => {
  it('distributes rounded growth by configured weights', () => {
    const task = {
      task_id: 'task_demo',
      title: 'Demo',
      region_id: 'region_town_ocki',
      steps: [{ step_index: 0, step_type: 'review', phase: 'done', title: 'Done', instruction: 'Done' }],
      task_variant_type: 'mainline',
      base_score: 3,
      ability_reward_weights: {
        autonomy: 0.1,
        questioning: 0.1,
        judgment: 0.2,
        creativity: 0.2,
        perception: 0.25,
        collaboration: 0.15,
      },
    } satisfies TaskDefinition;

    const result = buildStructuredAbilityRewards(DEFAULT_SIX_ABILITIES, task, 1.6, 1.2);
    expect(result.totalGain).toBeGreaterThan(0);
    expect(
      Object.values(result.distributedGains).reduce((sum, value) => sum + value, 0)
    ).toBe(result.totalGain);
    expect(result.highlightAbilityKeys).toEqual(['perception', 'judgment', 'creativity']);
  });
});
