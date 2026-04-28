import { describe, expect, it } from 'vitest';

import { countSelectionErrors, resolveQualityCheck } from '@/lib/course/quality';

describe('task quality gate', () => {
  it('counts symmetric selection errors for clean steps', () => {
    const errors = countSelectionErrors(
      [
        { id: 'a', label: 'A', is_correct: true },
        { id: 'b', label: 'B', is_correct: true },
        { id: 'c', label: 'C', is_correct: false },
      ],
      ['a', 'c']
    );
    expect(errors).toBe(2);
  });

  it('maps error count to quality tier', () => {
    expect(resolveQualityCheck(0).tier).toBe('excellent');
    expect(resolveQualityCheck(1).tier).toBe('normal');
    expect(resolveQualityCheck(3).tier).toBe('poor');
  });
});
