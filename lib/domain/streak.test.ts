import { describe, expect, it } from 'vitest';

import {
  applyMissedDaysWithFreezes,
  computeMissedDays,
  onQualifyingTaskComplete,
  streakRepairPrice,
} from '@/lib/domain/streak';

describe('computeMissedDays', () => {
  it('same day as last task => 0', () => {
    const today = new Date('2026-03-22T10:00:00');
    expect(computeMissedDays(today, '2026-03-22')).toBe(0);
  });
  it('yesterday was last task => 0', () => {
    const today = new Date('2026-03-22T10:00:00');
    expect(computeMissedDays(today, '2026-03-21')).toBe(0);
  });
  it('two days gap => 1 missed', () => {
    const today = new Date('2026-03-22T10:00:00');
    expect(computeMissedDays(today, '2026-03-20')).toBe(1);
  });
});

describe('applyMissedDaysWithFreezes', () => {
  it('breaks when freezes insufficient', () => {
    const r = applyMissedDaysWithFreezes(3, 5, { ownedCount: 2 }, 2);
    expect(r.broke).toBe(true);
    expect(r.streakAfter).toBe(0);
    expect(r.freezeUsed).toBe(2);
  });
  it('keeps streak when freezes cover', () => {
    const r = applyMissedDaysWithFreezes(2, 5, { ownedCount: 2 }, 2);
    expect(r.broke).toBe(false);
    expect(r.streakAfter).toBe(5);
  });
});

describe('onQualifyingTaskComplete', () => {
  it('increments from yesterday', () => {
    const today = new Date('2026-03-22T12:00:00');
    const r = onQualifyingTaskComplete(today, '2026-03-21', 3);
    expect(r.streak).toBe(4);
    expect(r.lastQualifyingTaskDate).toBe('2026-03-22');
  });
  it('same day no increment', () => {
    const today = new Date('2026-03-22T12:00:00');
    const r = onQualifyingTaskComplete(today, '2026-03-22', 7);
    expect(r.streak).toBe(7);
  });
});

describe('streakRepairPrice', () => {
  it('uses tier table', () => {
    const tiers = [
      [1, 30],
      [7, 50],
      [14, 80],
    ] as [number, number][];
    expect(streakRepairPrice(1, tiers)).toBe(30);
    expect(streakRepairPrice(8, tiers)).toBe(50);
  });
});
