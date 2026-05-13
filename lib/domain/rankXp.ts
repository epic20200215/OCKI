import type rankJson from '@/assets/config/config_rank.json';

export type RankXpSnapshot = {
  rankNameKey: string;
  rankIndex: number;
  starCount: number;
  maxStars: number;
  currentXp: number;
  previousMilestoneXp: number;
  nextMilestoneXp: number;
  progressPercent: number;
  xpIntoStar: number;
  xpForStar: number;
  isMaxRank: boolean;
};

type RankConfig = typeof rankJson;

function thresholdKey(rankNameKey: string) {
  return rankNameKey.replace(/^rank_/, '');
}

function sumThreshold(values: number[] | undefined) {
  return (values ?? []).reduce((sum, value) => sum + value, 0);
}

export function getRankXpMilestones(rank: RankConfig) {
  return rank.RANK_NAMES.map((rankNameKey) => {
    const entry = rank.RANK_THRESHOLDS[
      thresholdKey(rankNameKey) as keyof typeof rank.RANK_THRESHOLDS
    ];
    return {
      rankNameKey,
      stars: (entry?.stars ?? []).map(sumThreshold),
    };
  });
}

export function resolveRankXpSnapshot(totalXp: number, rank: RankConfig): RankXpSnapshot {
  const safeXp = Math.max(0, Math.floor(totalXp));
  const milestones = getRankXpMilestones(rank);
  let previousMilestoneXp = 0;

  for (let rankIndex = 0; rankIndex < milestones.length; rankIndex += 1) {
    const item = milestones[rankIndex]!;
    const nextRank = milestones[rankIndex + 1];
    const stars = item.stars.length ? item.stars : [previousMilestoneXp + rank.ENDGAME_INCREMENT];
    const nextRankFirst = nextRank?.stars[0];

    for (let starIndex = 0; starIndex < stars.length; starIndex += 1) {
      const nextMilestoneXp = stars[starIndex]!;
      if (safeXp < nextMilestoneXp) {
        const span = Math.max(1, nextMilestoneXp - previousMilestoneXp);
        const xpIntoStar = Math.max(0, safeXp - previousMilestoneXp);
        return {
          rankNameKey: item.rankNameKey,
          rankIndex,
          starCount: starIndex,
          maxStars: stars.length,
          currentXp: safeXp,
          previousMilestoneXp,
          nextMilestoneXp,
          progressPercent: Math.round((xpIntoStar / span) * 100),
          xpIntoStar,
          xpForStar: span,
          isMaxRank: false,
        };
      }
      previousMilestoneXp = nextMilestoneXp;
    }

    if (nextRankFirst != null && safeXp < nextRankFirst) {
      const span = Math.max(1, nextRankFirst - previousMilestoneXp);
      const xpIntoStar = Math.max(0, safeXp - previousMilestoneXp);
      return {
        rankNameKey: item.rankNameKey,
        rankIndex,
        starCount: stars.length,
        maxStars: stars.length,
        currentXp: safeXp,
        previousMilestoneXp,
        nextMilestoneXp: nextRankFirst,
        progressPercent: Math.round((xpIntoStar / span) * 100),
        xpIntoStar,
        xpForStar: span,
        isMaxRank: false,
      };
    }
  }

  const last = milestones[milestones.length - 1]!;
  const endgameStep = Math.max(1, rank.ENDGAME_INCREMENT);
  const extra = safeXp - previousMilestoneXp;
  const extraStars = Math.floor(extra / endgameStep);
  const xpIntoStar = extra % endgameStep;
  return {
    rankNameKey: last.rankNameKey,
    rankIndex: milestones.length - 1,
    starCount: (last.stars.length || 5) + extraStars,
    maxStars: last.stars.length || 5,
    currentXp: safeXp,
    previousMilestoneXp: previousMilestoneXp + extraStars * endgameStep,
    nextMilestoneXp: previousMilestoneXp + (extraStars + 1) * endgameStep,
    progressPercent: Math.round((xpIntoStar / endgameStep) * 100),
    xpIntoStar,
    xpForStar: endgameStep,
    isMaxRank: true,
  };
}

export function rankXpStepValue(snapshot: RankXpSnapshot) {
  return snapshot.rankIndex * 5 + snapshot.starCount;
}

export function computeTaskRankXp({
  taskVariantType,
  baseScore,
  qualityWeight = 1,
  iterationBonus = 1,
}: {
  taskVariantType?: string;
  baseScore?: number;
  qualityWeight?: number;
  iterationBonus?: number;
}) {
  const base = Math.max(1, baseScore ?? (taskVariantType === 'mainline' ? 4 : 2));
  const variantBoost = taskVariantType === 'mainline' ? 20 : taskVariantType === 'daily' ? 10 : 12;
  const quality = Math.max(0.7, Math.min(1.5, qualityWeight || 1));
  const iteration = Math.max(0.9, Math.min(1.25, iterationBonus || 1));
  const variantFloor = taskVariantType === 'mainline' ? 80 : taskVariantType === 'daily' ? 30 : 40;
  return Math.max(variantFloor, Math.round(base * variantBoost * quality * iteration));
}
