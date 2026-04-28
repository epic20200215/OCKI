const DEFAULT_TIMEOUT_MS = 10_000;

export type AiEvaluatePayload = {
  stepId: string;
  userInput: string;
  language: string;
};

export type AiEvaluateResult =
  | { ok: true; body: string; qualityHint?: number }
  | { ok: false; code: 'network' | 'timeout' | 'http'; message: string };

/**
 * Calls Serverless proxy. Base URL from env EXPO_PUBLIC_AI_PROXY_URL.
 * On failure returns structured error for UI retry / fallback (see spec §33.2).
 */
export async function evaluateStep(
  payload: AiEvaluatePayload,
  signal?: AbortSignal
): Promise<AiEvaluateResult> {
  const base = process.env.EXPO_PUBLIC_AI_PROXY_URL;
  if (!base) {
    return {
      ok: true,
      body: '【Offline】Set EXPO_PUBLIC_AI_PROXY_URL to call your Serverless proxy (spec §33.2).',
      qualityHint: 1.05,
    };
  }
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);
  try {
    const res = await fetch(`${base.replace(/\/$/, '')}/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: signal ?? controller.signal,
    });
    if (!res.ok) {
      return { ok: false, code: 'http', message: `HTTP ${res.status}` };
    }
    const body = await res.text();
    return { ok: true, body };
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown';
    if ((e as Error).name === 'AbortError') {
      return { ok: false, code: 'timeout', message: msg };
    }
    return { ok: false, code: 'network', message: msg };
  } finally {
    clearTimeout(t);
  }
}

export const AI_FALLBACK_QUALITY = 1.0;
