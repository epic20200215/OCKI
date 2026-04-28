import { describe, expect, it } from 'vitest';

import {
  advanceExplorationLicenseProgress,
  resolveExplorationLicense,
} from '@/lib/domain/explorationLicense';

describe('exploration license progression', () => {
  it('keeps current level when progress has not reached next threshold', () => {
    const next = resolveExplorationLicense({ level: 'C', progress: 1 });
    expect(next.level).toBe('C');
  });

  it('promotes license when eligible probe progress reaches threshold', () => {
    const next = advanceExplorationLicenseProgress({ level: 'C', progress: 1 }, 1);
    expect(next.level).toBe('B');
    expect(next.progress).toBe(2);
  });
});
