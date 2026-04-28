export type RegionDef = {
  region_id: string;
  unlock_completed_tasks: number;
  name?: string;
  short_name?: string;
};

export function isRegionUnlocked(
  region: RegionDef,
  completedTaskCount: number
): boolean {
  return completedTaskCount >= region.unlock_completed_tasks;
}

export function listUnlockedRegions(
  regions: RegionDef[],
  completedTaskCount: number
): RegionDef[] {
  return regions.filter((r) => isRegionUnlocked(r, completedTaskCount));
}

export function listNewlyUnlockedRegions(
  regions: RegionDef[],
  previousCompletedTaskCount: number,
  currentCompletedTaskCount: number
): RegionDef[] {
  return regions.filter(
    (region) =>
      !isRegionUnlocked(region, previousCompletedTaskCount) &&
      isRegionUnlocked(region, currentCompletedTaskCount)
  );
}
