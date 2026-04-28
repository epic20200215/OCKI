import type { RankConfig } from '@/lib/config/configManager';
import type { SixAbilities } from '@/lib/domain/rank';
import { canEvolveStar } from '@/lib/domain/rank';

export type RankSnapshot = {
  rankNameKey: string;
  starCount: number;
};

/** `rank_apprentice` → `apprentice` for `RANK_THRESHOLDS` keys */
export function rankThresholdKey(rankNameKey: string): string {
  return rankNameKey.replace(/^rank_/, '');
}

function isEndgameRank(rankNameKey: string, cfg: RankConfig): boolean {
  return rankNameKey === cfg.RANK_NAMES[cfg.RANK_NAMES.length - 1];
}

function endgameStarsByAbilities(abilities: SixAbilities, rankNameKey: string, cfg: RankConfig): number | null {
  const key = rankThresholdKey(rankNameKey);
  const entry = cfg.RANK_THRESHOLDS[key as keyof typeof cfg.RANK_THRESHOLDS];
  const stars = entry?.stars ?? [];
  if (!stars.length) return null;

  const baseStarCount = stars.length;
  const lastThreshold = stars[baseStarCount - 1];
  const increment = Math.max(1, cfg.ENDGAME_INCREMENT || 0);
  const vals = [
    abilities.autonomy,
    abilities.questioning,
    abilities.judgment,
    abilities.creativity,
    abilities.perception,
    abilities.collaboration,
  ];

  const extra = Math.min(
    ...vals.map((v, i) => Math.floor((v - (lastThreshold[i] ?? 0)) / increment))
  );

  return baseStarCount + Math.max(0, extra);
}

export function compareRankSnapshot(a: RankSnapshot, b: RankSnapshot, cfg: RankConfig): number {
  const names = cfg.RANK_NAMES;
  const ai = Math.max(0, names.indexOf(a.rankNameKey));
  const bi = Math.max(0, names.indexOf(b.rankNameKey));
  if (ai !== bi) return ai - bi;
  return a.starCount - b.starCount;
}

export function normalizeRankSnapshot(snapshot: RankSnapshot, cfg: RankConfig): RankSnapshot {
  const names = cfg.RANK_NAMES;
  const ri = Math.max(0, names.indexOf(snapshot.rankNameKey));
  const rankNameKey = names[ri] ?? 'rank_apprentice';
  const key = rankThresholdKey(rankNameKey);
  const entry = cfg.RANK_THRESHOLDS[key as keyof typeof cfg.RANK_THRESHOLDS];
  const maxStars = Math.max(0, entry?.stars?.length ?? 0);
  const starCount = Math.max(0, snapshot.starCount);

  return {
    rankNameKey,
    starCount: isEndgameRank(rankNameKey, cfg) ? starCount : Math.min(starCount, maxStars),
  };
}

export function rankStepValue(snapshot: RankSnapshot, cfg: RankConfig): number {
  const safe = normalizeRankSnapshot(snapshot, cfg);
  const ri = Math.max(0, cfg.RANK_NAMES.indexOf(safe.rankNameKey));
  return ri * 10 + safe.starCount;
}

export function nextRankSnapshot(current: RankSnapshot, cfg: RankConfig): RankSnapshot | null {
  const names = cfg.RANK_NAMES;
  const safe = normalizeRankSnapshot(current, cfg);
  const ri = Math.max(0, names.indexOf(safe.rankNameKey));
  const key = rankThresholdKey(safe.rankNameKey);
  const entry = cfg.RANK_THRESHOLDS[key as keyof typeof cfg.RANK_THRESHOLDS];
  const stars = entry?.stars?.length ?? 0;

  if (safe.starCount < stars || isEndgameRank(safe.rankNameKey, cfg)) {
    return { rankNameKey: safe.rankNameKey, starCount: safe.starCount + 1 };
  }

  const nextName = names[ri + 1];
  if (!nextName) return null;
  const nextKey = rankThresholdKey(nextName);
  const nextEntry = cfg.RANK_THRESHOLDS[nextKey as keyof typeof cfg.RANK_THRESHOLDS];
  if (!nextEntry?.stars?.length) return null;
  return { rankNameKey: nextName, starCount: 1 };
}

/**
 * Highest rank + star count the user has reached by six-ability thresholds
 * (see `config_rank.json` / 策划段位表).
 */
export function abilityRankSnapshot(
  abilities: SixAbilities,
  cfg: RankConfig
): RankSnapshot {
  const names = cfg.RANK_NAMES;
  let bestRi = 0;
  let bestSi = -1;

  names.forEach((nameKey, ri) => {
    const tk = rankThresholdKey(nameKey);
    const entry = cfg.RANK_THRESHOLDS[tk as keyof typeof cfg.RANK_THRESHOLDS];
    if (!entry) return;
    entry.stars.forEach((_, si) => {
      if (canEvolveStar(abilities, tk, si, cfg.RANK_THRESHOLDS)) {
        if (ri > bestRi || (ri === bestRi && si > bestSi)) {
          bestRi = ri;
          bestSi = si;
        }
      }
    });
  });

  if (bestSi < 0) {
    return { rankNameKey: names[0] ?? 'rank_apprentice', starCount: 0 };
  }

  const rankNameKey = names[bestRi] ?? 'rank_apprentice';
  if (isEndgameRank(rankNameKey, cfg)) {
    const endgameStars = endgameStarsByAbilities(abilities, rankNameKey, cfg);
    if (endgameStars !== null) {
      return { rankNameKey, starCount: endgameStars };
    }
  }

  return { rankNameKey, starCount: bestSi + 1 };
}
