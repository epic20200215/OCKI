import rankJson from '../../assets/config/config_rank.json';
import { DEFAULT_SIX_ABILITIES } from '@/lib/domain/sixAbilitiesProgress';
import { abilityRankSnapshot, nextRankSnapshot, normalizeRankSnapshot } from '@/lib/domain/rankDisplay';

import { describe, expect, it } from 'vitest';

describe('abilityRankSnapshot', () => {
  it('returns first rank with 0 stars when below first threshold', () => {
    const s = abilityRankSnapshot(DEFAULT_SIX_ABILITIES, rankJson);
    expect(s.rankNameKey).toBe('rank_apprentice');
    expect(s.starCount).toBe(0);
  });

  it('counts first star when all abilities meet apprentice star 0', () => {
    const abilities = {
      autonomy: 5,
      questioning: 5,
      judgment: 5,
      creativity: 5,
      perception: 5,
      collaboration: 5,
    };
    const s = abilityRankSnapshot(abilities, rankJson);
    expect(s.rankNameKey).toBe('rank_apprentice');
    expect(s.starCount).toBe(1);
  });

  it('prefers higher rank when assistant thresholds are met', () => {
    const abilities = {
      autonomy: 40,
      questioning: 40,
      judgment: 40,
      creativity: 40,
      perception: 40,
      collaboration: 40,
    };
    const s = abilityRankSnapshot(abilities, rankJson);
    expect(s.rankNameKey).toBe('rank_assistant');
    expect(s.starCount).toBe(2);
  });

  it('caps assistant at 3 stars before investigator threshold', () => {
    const abilities = {
      autonomy: 60,
      questioning: 60,
      judgment: 60,
      creativity: 60,
      perception: 60,
      collaboration: 60,
    };
    const s = abilityRankSnapshot(abilities, rankJson);
    expect(s.rankNameKey).toBe('rank_assistant');
    expect(s.starCount).toBe(3);
  });

  it('normalizes legacy over-cap stars by rank max', () => {
    const s = normalizeRankSnapshot({ rankNameKey: 'rank_apprentice', starCount: 5 }, rankJson);
    expect(s.rankNameKey).toBe('rank_apprentice');
    expect(s.starCount).toBe(2);
  });

  it('keeps pioneer stars unbounded in normalize', () => {
    const s = normalizeRankSnapshot({ rankNameKey: 'rank_pioneer', starCount: 99 }, rankJson);
    expect(s.rankNameKey).toBe('rank_pioneer');
    expect(s.starCount).toBe(99);
  });

  it('supports pioneer stars beyond configured 5 by ENDGAME_INCREMENT', () => {
    const abilities = {
      autonomy: 1294,
      questioning: 1294,
      judgment: 1294,
      creativity: 1294,
      perception: 1294,
      collaboration: 1294,
    };
    const s = abilityRankSnapshot(abilities, rankJson);
    expect(s.rankNameKey).toBe('rank_pioneer');
    expect(s.starCount).toBe(7);
  });

  it('nextRankSnapshot keeps increasing in pioneer rank', () => {
    const next = nextRankSnapshot({ rankNameKey: 'rank_pioneer', starCount: 5 }, rankJson);
    expect(next).toEqual({ rankNameKey: 'rank_pioneer', starCount: 6 });
  });
});


