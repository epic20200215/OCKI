/**
 * Child-safe telemetry: no free-text PII. Operator can enable:
 * - `EXPO_PUBLIC_ANALYTICS_INGEST_URL` — POST JSON batches (see `flushAnalyticsQueue`).
 * - `EXPO_PUBLIC_REMOTE_CONFIG_URL` — JSON object merged into local RC cache (`getRemoteConfigString`).
 *
 * Native Firebase modules are optional for store builds with separate compliance review.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, type AppStateStatus } from 'react-native';

const RC_STORAGE_KEY = 'ocki_remote_config_cache_v1';
const ANALYTICS_QUEUE_KEY = 'ocki_analytics_queue_v1';
const MAX_QUEUE = 40;

let rcMemory: Record<string, unknown> = {};
let rcHydrated = false;

export async function hydrateRemoteConfig(): Promise<void> {
  if (!rcHydrated) {
    try {
      const raw = await AsyncStorage.getItem(RC_STORAGE_KEY);
      if (raw) rcMemory = JSON.parse(raw) as Record<string, unknown>;
    } catch {
      rcMemory = {};
    }
    rcHydrated = true;
  }

  const url = process.env.EXPO_PUBLIC_REMOTE_CONFIG_URL;
  if (!url) return;
  try {
    const res = await fetch(url);
    if (!res.ok) return;
    const remote = (await res.json()) as Record<string, unknown>;
    rcMemory = { ...rcMemory, ...remote };
    await AsyncStorage.setItem(RC_STORAGE_KEY, JSON.stringify(rcMemory));
  } catch {
    /* offline / invalid JSON */
  }
}

/** Synchronous read from last hydrated RC (defaults until network fetch completes). */
export function getRemoteConfigString(key: string, fallback: string): string {
  const v = rcMemory[key];
  return typeof v === 'string' ? v : fallback;
}

type QueuedEvent = {
  name: string;
  params?: Record<string, string | number | boolean>;
  t: number;
};

export function logEvent(name: string, params?: Record<string, string | number | boolean>) {
  if (__DEV__) {
    console.debug('[ocki:analytics]', name, params);
  }
  void enqueueEvent(name, params);
}

async function enqueueEvent(
  name: string,
  params?: Record<string, string | number | boolean>
): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(ANALYTICS_QUEUE_KEY);
    const q: QueuedEvent[] = raw ? (JSON.parse(raw) as QueuedEvent[]) : [];
    q.push({ name, params, t: Date.now() });
    while (q.length > MAX_QUEUE) q.shift();
    await AsyncStorage.setItem(ANALYTICS_QUEUE_KEY, JSON.stringify(q));
  } catch {
    /* */
  }
  scheduleFlush();
}

let flushTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleFlush() {
  if (flushTimer != null) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    void flushAnalyticsQueue();
  }, 2500);
}

export async function flushAnalyticsQueue(): Promise<void> {
  const url = process.env.EXPO_PUBLIC_ANALYTICS_INGEST_URL;
  if (!url) return;
  let raw: string | null;
  try {
    raw = await AsyncStorage.getItem(ANALYTICS_QUEUE_KEY);
  } catch {
    return;
  }
  if (!raw) return;
  let events: QueuedEvent[];
  try {
    events = JSON.parse(raw) as QueuedEvent[];
  } catch {
    return;
  }
  if (!events.length) return;
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        app: 'ocki-mobile',
        events,
      }),
    });
    await AsyncStorage.removeItem(ANALYTICS_QUEUE_KEY);
  } catch {
    /* keep queue for next flush */
  }
}

export function subscribeAnalyticsFlushOnBackground(): () => void {
  const onChange = (s: AppStateStatus) => {
    if (s === 'background' || s === 'inactive') {
      void flushAnalyticsQueue();
    }
  };
  const sub = AppState.addEventListener('change', onChange);
  return () => sub.remove();
}
