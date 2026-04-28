import type { RewardsConfig } from '@/lib/config/configManager';

/** Map scalar quality_weight to letter grade using config thresholds (high → A). */
export function gradeFromQuality(
  quality: number,
  thresholds: RewardsConfig['GRADE_THRESHOLDS']
): string {
  const order = ['A', 'B', 'C', 'D'] as const;
  for (const g of order) {
    const t = thresholds[g];
    if (t != null && quality >= t) return g;
  }
  return 'D';
}

export function resolveAttemptQuality(inputs: Record<string, unknown>): number {
  if (typeof inputs.quality === 'number' && Number.isFinite(inputs.quality)) {
    return inputs.quality;
  }
  if (typeof inputs.aiQuality === 'number' && Number.isFinite(inputs.aiQuality)) {
    return inputs.aiQuality;
  }
  return 1;
}
