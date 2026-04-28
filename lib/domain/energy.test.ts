import { describe, expect, it } from 'vitest';

import { applyPassiveRecovery, canStartTask } from '@/lib/domain/energy';

describe('energy', () => {
  it('passive recovery caps at max', () => {
    const t0 = Date.now();
    const { energy } = applyPassiveRecovery(58, 60, t0, t0 + 30 * 60 * 1000, 15);
    expect(energy).toBe(60);
  });
  it('cannot start when below cost', () => {
    expect(canStartTask(19, 20)).toBe(false);
    expect(canStartTask(20, 20)).toBe(true);
  });
});
