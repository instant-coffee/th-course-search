import type { CourseItem } from '../types.ts';

const API_BASE_URL = 'https://coursetreesearch-service-sandbox.dev.tophat.com';

// ---------- Performance helpers ----------
// Normalize queries to maximize cache hits
const normalizeQuery = (q: string) => q.trim().toLowerCase();

// Basic LRU cache for recent queries (max 200 entries)
const MAX_CACHE = 200;
const cache = new Map<string, CourseItem[]>();
const setCache = (key: string, value: CourseItem[]) => {
  if (cache.has(key)) cache.delete(key); // refresh recency
  cache.set(key, value);
  if (cache.size > MAX_CACHE) {
    const firstKey = cache.keys().next().value as string | undefined;
    if (firstKey) cache.delete(firstKey);
  }
};
export const clearCourseCache = () => cache.clear();

// Track in-flight requests to de-duplicate concurrent calls
const inFlight = new Map<string, Promise<CourseItem[]>>();

// Merge multiple AbortSignals safely
function mergeSignals(signals: (AbortSignal | undefined)[]): AbortSignal | undefined {
  const valid = signals.filter(Boolean) as AbortSignal[];
  if (valid.length === 0) return undefined;
  // AbortSignal.any is supported in modern runtimes; fall back if unavailable
  if (typeof AbortSignal !== 'undefined' && AbortSignal.any) return AbortSignal.any(valid);
  const controller = new AbortController();
  const onAbort = () => controller.abort();
  valid.forEach(s => s.addEventListener('abort', onAbort, { once: true }));
  return controller.signal;
}

// Fetch with retries + timeout for resiliency
async function fetchWithRetries(
  url: string,
  opts: { signal?: AbortSignal; retries?: number; timeoutMs?: number }
): Promise<Response> {
  const { signal, retries = 2, timeoutMs = 8000 } = opts;
  let attempt = 0;
  let lastErr: unknown;

  while (attempt <= retries) {
    const attemptController = new AbortController();
    const timer = setTimeout(() => attemptController.abort(), timeoutMs);
    const merged = mergeSignals([signal, attemptController.signal]);
    try {
      const res = await fetch(url, { method: 'GET', headers: { 'Accept': 'application/json' }, signal: merged });
      clearTimeout(timer);
      if (res.ok) return res;
      // Retry on transient server / rate-limit errors
      if ([429, 500, 502, 503, 504].includes(res.status)) {
        lastErr = new Error(`HTTP ${res.status}`);
      } else {
        throw new Error(`HTTP ${res.status}`);
      }
    } catch (err) {
      clearTimeout(timer);
      lastErr = err;
    }
    // backoff with jitter: 150ms * 2^attempt ± 50ms
    const base = 150 * Math.pow(2, attempt);
    const jitter = (Math.random() - 0.5) * 100;
    await new Promise(r => setTimeout(r, Math.max(0, base + jitter)));
    attempt++;
  }
  throw lastErr instanceof Error ? lastErr : new Error('Request failed');
}

export async function searchCourseTree(query: string, options?: { signal?: AbortSignal; minLength?: number }): Promise<CourseItem[]> {
  const { signal, minLength = 2 } = options ?? {};
  const q = normalizeQuery(query);

  // Guard: avoid spamming API for tiny or empty inputs
  if (q.length < minLength) return [];

  // Cache hit
  const cacheHit = cache.get(q);
  if (cacheHit) return cacheHit;

  // In-flight de-duplication
  const existing = inFlight.get(q);
  if (existing) return existing;

  const url = `${API_BASE_URL}/?query=${encodeURIComponent(q)}`;

  const p = (async () => {
    const res = await fetchWithRetries(url, { signal });
    const data = (await res.json()) as unknown;

    // Basic shape validation (avoid poisoning cache)
    if (!Array.isArray(data)) return [];
    // Narrow to CourseItem-like objects
    const safe: CourseItem[] = data.filter((d: any) => d && typeof d.id === 'number' && typeof d.parent_id === 'number' && typeof d.name === 'string');

    setCache(q, safe);
    return safe;
  })();

  inFlight.set(q, p);
  try {
    const out = await p;
    return out;
  } finally {
    inFlight.delete(q);
  }
}


export async function prefetchCourseTree(queries: string[]) {
  await Promise.all(queries.map(q => searchCourseTree(q).catch(() => undefined)));
}
