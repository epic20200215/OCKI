import { getExplorationLicenseConfig } from '@/lib/config/appConfig';
import type { ExplorationLicenseState } from '@/lib/stores/userStore.types';

export function resolveExplorationLicense(
  current: ExplorationLicenseState
): ExplorationLicenseState {
  const levels = getExplorationLicenseConfig().LICENSE_LEVELS;
  let resolvedLevel: ExplorationLicenseState['level'] = current.level;
  for (const level of levels) {
    const required = level.promotion_requires?.eligible_probe_completions ?? 0;
    if (current.progress >= required) {
      resolvedLevel = level.license_level as ExplorationLicenseState['level'];
    }
  }
  return {
    level: resolvedLevel,
    progress: current.progress,
  };
}

export function advanceExplorationLicenseProgress(
  current: ExplorationLicenseState,
  increment: number
): ExplorationLicenseState {
  if (increment <= 0) return resolveExplorationLicense(current);
  return resolveExplorationLicense({
    ...current,
    progress: current.progress + increment,
  });
}
