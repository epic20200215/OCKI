import { describe, expect, it } from 'vitest';

import { isRegionUnlocked, listNewlyUnlockedRegions, listUnlockedRegions } from '@/lib/domain/regions';

const regions = [
  { region_id: 'a', unlock_completed_tasks: 0 },
  { region_id: 'b', unlock_completed_tasks: 5 },
];

describe('regions', () => {
  it('unlocks by count', () => {
    expect(isRegionUnlocked(regions[1], 4)).toBe(false);
    expect(isRegionUnlocked(regions[1], 5)).toBe(true);
  });
  it('lists unlocked', () => {
    expect(listUnlockedRegions(regions, 3).map((r) => r.region_id)).toEqual(['a']);
  });

  it('lists newly unlocked between two task counts', () => {
    expect(listNewlyUnlockedRegions(regions, 3, 5).map((r) => r.region_id)).toEqual(['b']);
  });
});
