import type { CourseItem } from '../types.ts';

// Runtime type guards to safely narrow unknown JSON to CourseItem
type UnknownRecord = Record<string, unknown>;
const isRecord = (v: unknown): v is UnknownRecord => typeof v === 'object' && v !== null;
const isCourseItem = (v: unknown): v is CourseItem =>
  isRecord(v) &&
  typeof v.id === 'number' &&
  typeof v.parent_id === 'number' &&
  typeof v.name === 'string';

// This module is intentionally thin:
// - Fetching + minimal validation happen here.
// - Caching, retries, request de-dup, and cancellation are managed by React Query in the UI layer.

// NOTE: React Query already keys caching by the `queryKey`.
// We now derive normalization (trim/lowercase) at the call site in the query key itself
// (e.g., ['courseTree', query.trim().toLowerCase()]). Keeping a second normalization here
// can cause double work and split-cache keys if it diverges. => Commented out.
// const normalizeQuery = (q: string) => q.trim().toLowerCase();

// NOTE: Manual LRU cache is redundant with React Query's cache.
// React Query provides cache lifetime controls via `staleTime` and `gcTime`,
// plus deduplication across components. => Commented out.
// const MAX_CACHE = 200;
// const cache = new Map<string, CourseItem[]>();
// const setCache = (key: string, value: CourseItem[]) => {
//   if (cache.has(key)) cache.delete(key);
//   cache.set(key, value);
//   if (cache.size > MAX_CACHE) {
//     const firstKey = cache.keys().next().value as string | undefined;
//     if (firstKey) cache.delete(firstKey);
//   }
// };
// export const clearCourseCache = () => cache.clear();

// NOTE: In-flight request de-duplication is built into React Query per `queryKey`.
// Multiple components using the same key will share the same in-flight promise.
// => Commented out.
// const inFlight = new Map<string, Promise<CourseItem[]>>();

const API_BASE_URL = 'https://coursetreesearch-service-sandbox.dev.tophat.com';

// NOTE: React Query passes an AbortSignal into `queryFn` and handles retries/backoff.

// function mergeSignals(signals: (AbortSignal | undefined)[]): AbortSignal | undefined {
//   const valid = signals.filter(Boolean) as AbortSignal[];
//   if (valid.length === 0) return undefined;
//   // AbortSignal.any is supported in modern runtimes; fall back if unavailable
//   if (typeof AbortSignal !== 'undefined' && AbortSignal.any) return AbortSignal.any(valid);
//   const controller = new AbortController();
//   const onAbort = () => controller.abort();
//   valid.forEach(s => s.addEventListener('abort', onAbort, { once: true }));
//   return controller.signal;
// }

// async function fetchWithRetries(
//   url: string,
//   opts: { signal?: AbortSignal; retries?: number; timeoutMs?: number }
// ): Promise<Response> {
//   const { signal, retries = 2, timeoutMs = 8000 } = opts;
//   let attempt = 0;
//   let lastErr: unknown;

//   while (attempt <= retries) {
//     const attemptController = new AbortController();
//     const timer = setTimeout(() => attemptController.abort(), timeoutMs);
//     const merged = mergeSignals([signal, attemptController.signal]);
//     try {
//       const res = await fetch(url, { method: 'GET', headers: { 'Accept': 'application/json' }, signal: merged });
//       clearTimeout(timer);
//       if (res.ok) return res;
//       // Retry on transient server / rate-limit errors
//       if ([429, 500, 502, 503, 504].includes(res.status)) {
//         lastErr = new Error(`HTTP ${res.status}`);
//       } else {
//         throw new Error(`HTTP ${res.status}`);
//       }
//     } catch (err) {
//       clearTimeout(timer);
//       lastErr = err;
//     }
//     // backoff with jitter: 150ms * 2^attempt ± 50ms
//     const base = 150 * Math.pow(2, attempt);
//     const jitter = (Math.random() - 0.5) * 100;
//     await new Promise(r => setTimeout(r, Math.max(0, base + jitter)));
//     attempt++;
//   }
//   throw lastErr instanceof Error ? lastErr : new Error('Request failed');
// }

/**
 * Fetch course items for a query.
 * - Assumes React Query calls this with an AbortSignal and manages caching/retries.
 * - Performs minimal guarding + shape validation to avoid poisoning the cache.
 */
export async function searchCourseTree(
  query: string,
  options?: { signal?: AbortSignal; minLength?: number }
): Promise<CourseItem[]> {
  const { signal, minLength = 2 } = options ?? {};
  const q = query.trim(); // normalization now belongs to the queryKey
  if (q.length < minLength) return [];

  const url = `${API_BASE_URL}/?query=${encodeURIComponent(q)}`;
  const res = await fetch(url, { method: 'GET', headers: { Accept: 'application/json' }, signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const data = (await res.json()) as unknown;
  if (!Array.isArray(data)) return [];

  // Narrow to CourseItem via a proper type guard (no `any[]` casts)
  const safe: CourseItem[] = data.filter(isCourseItem);
  return safe;
}

// NOTE: Prefetching should be done with React Query's QueryClient.
// Example replacement at the call site:
// queryClient.prefetchQuery({
//   queryKey: ['courseTree', 'lab'],
//   queryFn: ({ signal }) => searchCourseTree('lab', { signal }),
//   staleTime: 60_000,
// });
// export async function prefetchCourseTree(queries: string[]) {
//   await Promise.all(queries.map(q => searchCourseTree(q).catch(() => undefined)));
// }
