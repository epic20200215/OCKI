import { describe, expect, it } from 'vitest';

import { gradeFromQuality, resolveAttemptQuality } from '@/lib/domain/resultGrade';

const thresholds = { A: 1.5, B: 1.0, C: 0.7, D: 0 };

describe('gradeFromQuality', () => {
  it('returns A for high quality', () => {
    expect(gradeFromQuality(1.6, thresholds)).toBe('A');
  });
  it('returns B in middle band', () => {
    expect(gradeFromQuality(1.2, thresholds)).toBe('B');
  });
  it('returns D below C threshold', () => {
    expect(gradeFromQuality(0.5, thresholds)).toBe('D');
  });
});

describe('resolveAttemptQuality', () => {
  it('prefers explicit quality', () => {
    expect(resolveAttemptQuality({ quality: 0.8 })).toBe(0.8);
  });
  it('falls back to aiQuality', () => {
    expect(resolveAttemptQuality({ aiQuality: 1.3 })).toBe(1.3);
  });
});
