import { describe, expect, it } from 'vitest';

import { bumpSixAfterTask, DEFAULT_SIX_ABILITIES } from '@/lib/domain/sixAbilitiesProgress';

const rewards = {
  SUB_TASK_GEM_BASE: 10,
  SUB_TASK_ABILITY_BASE: 2,
  MAIN_TASK_REWARD_MULTIPLIER: 1.5,
} as const;

describe('bumpSixAfterTask', () => {
  it('increases all dimensions and keeps precision', () => {

    const hi: typeof DEFAULT_SIX_ABILITIES = {
      autonomy: 9.99,
      questioning: 9.99,
      judgment: 9.99,
      creativity: 9.99,
      perception: 9.99,
      collaboration: 9.99,
    };
    const next = bumpSixAfterTask(hi, 'main', rewards as never);
    expect(next.autonomy).toBe(10.17);

  });

  it('main bump is larger than sub bump', () => {
    const m = bumpSixAfterTask(DEFAULT_SIX_ABILITIES, 'main', rewards as never);
    const s = bumpSixAfterTask(DEFAULT_SIX_ABILITIES, 'sub', rewards as never);
    expect(m.autonomy).toBeGreaterThan(s.autonomy);
  });
});
