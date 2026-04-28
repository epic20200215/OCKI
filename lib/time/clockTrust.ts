import AsyncStorage from '@react-native-async-storage/async-storage';

const LAST_TRUSTED_WALL_MS = 'ocki_last_trusted_wall_ms';
/** If wall clock is more than this many ms behind last trusted sample, treat as anomaly (e.g. user set time back). */
const ROLLBACK_TOLERANCE_MS = 120_000;

export type ClockCheckResult = { ok: true } | { ok: false; reason: 'rollback' };

/**
 * Call once per cold launch before trusting economy/streak logic.
 * On success, updates the trusted wall clock watermark.
 */
export async function validateClockOnLaunch(): Promise<ClockCheckResult> {
  const prevRaw = await AsyncStorage.getItem(LAST_TRUSTED_WALL_MS);
  const now = Date.now();
  if (prevRaw) {
    const prev = parseInt(prevRaw, 10);
    if (!Number.isNaN(prev) && now < prev - ROLLBACK_TOLERANCE_MS) {
      return { ok: false, reason: 'rollback' };
    }
  }
  await AsyncStorage.setItem(LAST_TRUSTED_WALL_MS, String(now));
  return { ok: true };
}

/** User acknowledged risk after large clock change — reset watermark to now. */
export async function trustClockAfterUserAck(): Promise<void> {
  await AsyncStorage.setItem(LAST_TRUSTED_WALL_MS, String(Date.now()));
}
