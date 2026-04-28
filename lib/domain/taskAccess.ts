import type { RegionsConfig } from '@/lib/config/configManager';
import { isRegionUnlocked } from '@/lib/domain/regions';

export function findRegionDef(regions: RegionsConfig['REGIONS'], regionId: string) {
  return regions.find((r) => r.region_id === regionId);
}

export function canStartTaskForRegion(
  regions: RegionsConfig['REGIONS'],
  regionId: string,
  lifetimeCompletedTasks: number
): { ok: true } | { ok: false; region_id: string; required: number } {
  const def = findRegionDef(regions, regionId);
  if (!def) return { ok: true };
  if (isRegionUnlocked(def, lifetimeCompletedTasks)) return { ok: true };
  return {
    ok: false,
    region_id: def.region_id,
    required: def.unlock_completed_tasks,
  };
}
