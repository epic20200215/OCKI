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
  town: '奥奇城镇',
  beach: '潮汐海岸',
};

export function getRegionLabel(regionId: string | null | undefined, fallback?: string | null) {
  if (!regionId) return '未知区域';
  return REGION_NAME_FALLBACKS[regionId] ?? fallback ?? regionId;
}
