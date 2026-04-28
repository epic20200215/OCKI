import { describe, expect, it } from 'vitest';

import { assignTasksForCalendarDay, pickIndex } from '@/lib/domain/dailyAssignment';

describe('pickIndex', () => {
  it('is stable for same seed', () => {
    expect(pickIndex('2026-03-24|main', 4)).toBe(pickIndex('2026-03-24|main', 4));
  });

  it('differs by slot', () => {
    const m = pickIndex('2026-03-24|main', 10);
    const s = pickIndex('2026-03-24|sub', 10);
    expect(m === s).toBe(false);
  });
});

describe('assignTasksForCalendarDay', () => {
  it('picks from pools deterministically', () => {
    const main = ['a', 'b', 'c'];
    const sub = ['x', 'y', 'z'];
    const r1 = assignTasksForCalendarDay('2026-01-01', main, sub);
    const r2 = assignTasksForCalendarDay('2026-01-01', main, sub);
    expect(r1).toEqual(r2);
  });

  it('changes when calendar day changes', () => {
    const main = ['a', 'b'];
    const sub = ['x', 'y'];
    const r1 = assignTasksForCalendarDay('2026-01-01', main, sub);
    const r2 = assignTasksForCalendarDay('2026-01-02', main, sub);
    expect(r1.mainTaskId === r2.mainTaskId && r1.subTaskId === r2.subTaskId).toBe(false);
  });
});
