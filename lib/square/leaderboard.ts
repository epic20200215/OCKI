import type { RegionsConfig } from '@/lib/config/configManager';
import { listUnlockedRegions } from '@/lib/domain/regions';
import { rankScore } from '@/lib/rank/rankPresentation';
import type { SquareMockUser } from '@/lib/square/mockSquareData';

export type SquareLeaderboardRow = {
  userId: string;
  nickname: string;
  rankNameKey: string;
  starCount: number;
  score: number;
  position: number;
  isSelf: boolean;
  isFollowed: boolean;
};

export type SquareLeaderboardSnapshot = {
  activeRegionId: string | null;
  activeRegionName: string;
  nextRegionId: string | null;
  nextRegionName: string | null;
  unlockedRegionCount: number;
  totalRegionCount: number;
  rows: SquareLeaderboardRow[];
  selfRow: SquareLeaderboardRow;
  gapToNext: number | null;
};

const REGION_NAME_FALLBACKS: Record<string, string> = {
  region_town_ocki: '奥奇城镇',
  region_farm_wheat: '麦穗农场',
  region_forest_echo: '回声森林',
  region_station_starloop: '星环探测站',
  region_lab_future: '未来科技馆',
  region_coast_tide: '潮汐海岸',
  region_art_creative: '创意艺术馆',
  region_game_workshop: '游戏工坊',
  region_medical_relief: '医疗救助站',
  region_arena_vigor: '跃能竞技场',
};

function regionLabel(regionId: string | null | undefined, fallback?: string | null) {
  if (!regionId) return '未知区域';
  return REGION_NAME_FALLBACKS[regionId] ?? fallback ?? regionId;
}

export function buildSquareLeaderboard({
  selfUser,
  mockUsers,
  followedIds,
  lifetimeTaskCompletes,
  regions,
  limit = 5,
}: {
  selfUser: SquareMockUser;
  mockUsers: SquareMockUser[];
  followedIds: string[];
  lifetimeTaskCompletes: number;
  regions: RegionsConfig['REGIONS'];
  limit?: number;
}): SquareLeaderboardSnapshot {
  const unlockedRegions = listUnlockedRegions(regions, lifetimeTaskCompletes);
  const activeRegion = unlockedRegions[unlockedRegions.length - 1] ?? regions[0] ?? null;
  const nextRegion =
    regions.find((region) => region.unlock_completed_tasks > lifetimeTaskCompletes) ?? null;

  const uniqueUsers = new Map<string, SquareMockUser>();
  uniqueUsers.set(selfUser.id, selfUser);
  for (const user of mockUsers) {
    if (!uniqueUsers.has(user.id)) uniqueUsers.set(user.id, user);
  }

  const sortedRows = [...uniqueUsers.values()]
    .sort((left, right) => {
      const scoreDelta =
        rankScore(right.rankNameKey, right.starCount) - rankScore(left.rankNameKey, left.starCount);
      if (scoreDelta !== 0) return scoreDelta;
      if (left.id === selfUser.id) return -1;
      if (right.id === selfUser.id) return 1;
      return left.nickname.localeCompare(right.nickname);
    })
    .map<SquareLeaderboardRow>((user, index) => ({
      userId: user.id,
      nickname: user.nickname,
      rankNameKey: user.rankNameKey,
      starCount: user.starCount,
      score: rankScore(user.rankNameKey, user.starCount),
      position: index + 1,
      isSelf: user.id === selfUser.id,
      isFollowed: followedIds.includes(user.id),
    }));

  const selfRow = sortedRows.find((row) => row.isSelf) ?? {
    userId: selfUser.id,
    nickname: selfUser.nickname,
    rankNameKey: selfUser.rankNameKey,
    starCount: selfUser.starCount,
    score: rankScore(selfUser.rankNameKey, selfUser.starCount),
    position: sortedRows.length + 1,
    isSelf: true,
    isFollowed: false,
  };

  const prevRow = selfRow.position > 1 ? sortedRows[selfRow.position - 2] : null;
  const gapToNext = prevRow ? Math.max(0, prevRow.score - selfRow.score) : null;

  return {
    activeRegionId: activeRegion?.region_id ?? null,
    activeRegionName: regionLabel(activeRegion?.region_id, activeRegion?.short_name ?? activeRegion?.name),
    nextRegionId: nextRegion?.region_id ?? null,
    nextRegionName: nextRegion
      ? regionLabel(nextRegion.region_id, nextRegion.short_name ?? nextRegion.name)
      : null,
    unlockedRegionCount: unlockedRegions.length,
    totalRegionCount: regions.length,
    rows: sortedRows.slice(0, limit),
    selfRow,
    gapToNext,
  };
}
