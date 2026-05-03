import type { RegionsConfig } from '@/lib/config/configManager';

export function findRegionDef(regions: RegionsConfig['REGIONS'], regionId: string) {
  return regions.find((r) => r.region_id === regionId);
}

export function canStartTaskForRegion(
  regions: RegionsConfig['REGIONS'],
  regionId: string,
  lifetimeCompletedTasks: number
): { ok: true } | { ok: false; region_id: string; required: number } {
  const def = findRegionDef(regions, regionId);
  return { ok: true };
}
