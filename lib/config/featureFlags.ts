/**
 * Central flags — off = hide entry points in UI (see Profile tab pattern).
 * Wire new surfaces with `isFeatureEnabled` before shipping half-built flows.
 */
export const FeatureFlags = {
  FEATURE_ACCOUNT: false,
  FEATURE_CLOUD_SYNC: false,
  FEATURE_SOCIAL: false,
  FEATURE_IAP: false,
  FEATURE_PUSH: false,
  FEATURE_SHARE: false,
} as const;

export type FeatureFlagKey = keyof typeof FeatureFlags;

export function isFeatureEnabled(key: FeatureFlagKey): boolean {
  return FeatureFlags[key];
}
