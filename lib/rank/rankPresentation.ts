import { getRankConfig } from '@/lib/config/appConfig';

export function getRankMaxStars(rankNameKey: string) {
  const rank = getRankConfig();
  const rankThresholdId = rankNameKey.replace(/^rank_/, '');
  return Math.max(
    1,
    rank.RANK_THRESHOLDS[rankThresholdId as keyof typeof rank.RANK_THRESHOLDS]?.stars?.length ?? 5
  );
}

export function isEndgameRank(rankNameKey: string) {
  const rank = getRankConfig();
  return rankNameKey === rank.RANK_NAMES[rank.RANK_NAMES.length - 1];
}

export function rankScore(rankNameKey: string, starCount: number) {
  const rank = getRankConfig();
  const idx = Math.max(0, rank.RANK_NAMES.indexOf(rankNameKey));
  return idx * 10 + Math.max(0, starCount);
}

export function displayRankLabel(
  rankNameKey: string,
  starCount: number,
  locale: string,
  t: (key: string) => string
) {
  const rank = t(`rank.${rankNameKey}`);
  const endgame = isEndgameRank(rankNameKey);
  const maxStars = getRankMaxStars(rankNameKey);
  const safeStar = Math.max(1, endgame ? starCount || 1 : Math.min(maxStars, starCount || 1));

  if (endgame) {
    return `${rank} ⭐x${safeStar}`;
  }

  const tierKey = `growth.star_tier_${safeStar}`;
  const tierText = t(tierKey);
  const zhFallbackTier: Record<number, string> = {
    1: '初级',
    2: '高级',
    3: '资深',
    4: '专家',
    5: '首席',
  };
  const tier = tierText === tierKey && locale.startsWith('zh') ? zhFallbackTier[safeStar] : tierText;
  return locale.startsWith('zh') ? `${tier}${rank}` : `${tier} ${rank}`;
}
