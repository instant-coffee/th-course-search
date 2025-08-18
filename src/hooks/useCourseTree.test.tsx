import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useCourseTree } from './useCourseTree';
import { searchCourseTree } from '../services/courseApi';
import type { CourseItem } from '../types';

// ---- fetch mock (useCourseTree -> courseApi -> fetch) -----------------------
const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

function mockFetchSuccess(payload: unknown) {
  mockFetch.mockResolvedValue({
    ok: true,
    json: async () => payload,
  } as Response);
}

function mockFetchFailure(status = 500) {
  mockFetch.mockResolvedValue({ ok: false, status } as unknown as Response);
}

// ---- helpers ----------------------------------------------------------------
function createClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Disable automatic retries in most tests so failures are immediate/predictable
        retry: false,
      },
    },
  });
}

function wrapperWith(client: QueryClient) {
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

describe('useCourseTree', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    // Ensure fake timers don't leak across tests
    vi.useRealTimers();
  });

  it('submit mode: does NOT fetch when query is shorter than minLength', async () => {
    const client = createClient();

    const { result } = renderHook(() => useCourseTree('a', { mode: 'submit', minLength: 2 }), {
      wrapper: wrapperWith(client),
    });

    expect(result.current.isFetching).toBe(false);
    expect(mockFetch).not.toHaveBeenCalled();
    expect(result.current.data).toBeUndefined();
  });

  it('submit mode: fetches and returns data when query length >= minLength', async () => {
    const client = createClient();
    const payload: CourseItem[] = [{ id: 1, name: 'A', parent_id: 0 }];
    mockFetchSuccess(payload);

    const { result } = renderHook(() => useCourseTree('ab', { mode: 'submit', minLength: 2 }), {
      wrapper: wrapperWith(client),
    });

    // React Query starts fetching on mount when `enabled` is true (length >= minLength)
    expect(mockFetch).toHaveBeenCalledTimes(1);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(payload);
  });

  
  it.skip('typeahead mode: waits for debounce before fetching', async () => {
    vi.useFakeTimers(); // important: debounce uses setTimeout

    const client = createClient();
    const payload: CourseItem[] = [{ id: 1, name: 'Lab', parent_id: 0 }];
    mockFetchSuccess(payload);

    const { result, rerender } = renderHook(
      ({ q }) => useCourseTree(q, { mode: 'typeahead', debounceMs: 300, minLength: 2 }),
      { wrapper: wrapperWith(client), initialProps: { q: 'l' } }
    );

    // Too short -> disabled -> fetch not called
    expect(mockFetch).not.toHaveBeenCalled();

    // User types "la" (>= 2) but debounce hasn't elapsed yet -> still no fetch
    rerender({ q: 'la' });
    expect(mockFetch).not.toHaveBeenCalled();

    // Advance past debounce window -> query should fire
    await act(async () => {
      await vi.advanceTimersByTimeAsync(301);
    });

    await vi.runOnlyPendingTimersAsync();

    await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(1));

    // Wait for React Query to resolve and update hook state
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(payload);
  });

  it('prefetch pattern: prefetchQuery warms cache; hook reads cached data without extra fetch', async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    const payload: CourseItem[] = [{ id: 42, name: 'Chemistry', parent_id: 0 }];
    mockFetchSuccess(payload);

    // Warm the cache; keep data fresh with a decent staleTime
    await client.prefetchQuery({
      queryKey: ['courseTree', 'chem'],
      queryFn: ({ signal }) => searchCourseTree('chem', { signal }),
      staleTime: 60_000,
    });

    // Reset mocks to ensure the next render doesn't hit the network
    vi.clearAllMocks();

    const { result } = renderHook(
      () => useCourseTree('chem', { mode: 'submit', staleTime: 60_000 }),
      { wrapper: wrapperWith(client) }
    );

    // Data should be available immediately from cache; no fetch called
    expect(result.current.data).toEqual(payload);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('propagates HTTP errors from the client', async () => {
    const client = createClient();
    mockFetchFailure(503);

    const { result } = renderHook(() => useCourseTree('ab', { mode: 'submit', retry: false }), {
     wrapper: wrapperWith(client),
   });

    // Ensure the failing request actually ran (no retried backoff)
    await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(Error);
    expect((result.current.error as Error).message).toContain('HTTP 503');
  });
});

// import React, { PropsWithChildren } from 'react';
// import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
// import { renderHook, act, waitFor } from '@testing-library/react';
// import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
// import { useCourseTree } from './useCourseTree';

// // Mock the API module that the hook calls
// vi.mock('../services/courseApi', () => ({
//   searchCourseTree: vi.fn(),
// }));

// import { searchCourseTree } from '../services/courseApi';

// function createClient() {
//   return new QueryClient({
//     defaultOptions: {
//       queries: {
//         retry: false,
//         refetchOnWindowFocus: false,
//         refetchOnReconnect: false,
//         refetchOnMount: false,
//       },
//     },
//   });
// }

// function createWrapper(queryClient: QueryClient) {
//   const Wrapper = ({ children }: PropsWithChildren) => (
//     <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
//   );
//   return Wrapper;
// }

// describe('useCourseTree + React Query integration', () => {
//   beforeEach(() => {
//     vi.clearAllMocks();
//   });

//   afterEach(() => {
//     vi.useRealTimers();
//   });

//   it('submit mode: does not fetch for short queries; fetches when length >= minLength', async () => {
//     const qc = createClient();
//     const wrapper = createWrapper(qc);

//   const mock = vi.mocked(searchCourseTree);

//     // short query: below minLength (2)
//     const { result, rerender } = renderHook(
//       ({ q }) => useCourseTree(q, { mode: 'submit', minLength: 2, retry: false }),
//       { wrapper, initialProps: { q: 'a' } }
//     );

//     expect(mock).not.toHaveBeenCalled();
//     expect(result.current.fetchStatus).toBe('idle');

//     // long enough: should fetch once
//     mock.mockResolvedValueOnce([]);
//     rerender({ q: 'ab' });

//     await waitFor(() => {
//       expect(result.current.isSuccess).toBe(true);
//     });
//   expect(mock).toHaveBeenCalledTimes(1);
//   // first arg is the normalized query string
//   expect(mock).toHaveBeenCalledWith('ab', expect.anything());
//   });

//   it('typeahead mode: respects debounce before fetching', async () => {
//     vi.useFakeTimers();
//   const qc = createClient();
//     const wrapper = createWrapper(qc);
//   const mock = vi.mocked(searchCourseTree);
//   mock.mockResolvedValue([]);

//     const { rerender } = renderHook(
//       ({ q }) => useCourseTree(q, { mode: 'typeahead', debounceMs: 500, minLength: 2, retry: false }),
//       { wrapper, initialProps: { q: 'a' } }
//     );

//     // still too short
//     expect(mock).not.toHaveBeenCalled();

//     // type to sufficient length, but debounce not elapsed yet
//     rerender({ q: 'ab' });
//     expect(mock).not.toHaveBeenCalled();

//     // advance almost to the edge
//     act(() => {
//       vi.advanceTimersByTime(499);
//     });
//     expect(mock).not.toHaveBeenCalled();

//     // tick past the debounce
//     act(() => {
//       vi.advanceTimersByTime(1);
//     });

//     await waitFor(() => {
//       expect(mock).toHaveBeenCalledTimes(1);
//     });
//     expect(mock).toHaveBeenCalledWith('ab', expect.anything());
//   });

//   it('prefetch pattern: prefetchQuery seeds cache; hook reads fresh data without extra fetch', async () => {
//   const qc = createClient();
//     const wrapper = createWrapper(qc);
//   const mock = vi.mocked(searchCourseTree);

//     const data = [{ id: 1, name: 'Lab A', parent_id: 0 }];
//     mock.mockResolvedValueOnce(data);

//     // Seed the cache
//     await qc.prefetchQuery({
//       queryKey: ['courseTree', 'lab'],
//       queryFn: ({ signal }) => searchCourseTree('lab', { signal, minLength: 2 }),
//       staleTime: 60_000,
//     });
//     expect(mock).toHaveBeenCalledTimes(1);

//     // Render hook with same key; should synchronously read from cache and not refetch while fresh
//     const { result } = renderHook(
//       () => useCourseTree('lab', { mode: 'submit', staleTime: 60_000, retry: false }),
//       { wrapper }
//     );

//     // Should already have data and not trigger another fetch
//   expect(result.current.data).toEqual(data);
//   expect(result.current.isSuccess).toBe(true);
//   expect(searchCourseTree).toHaveBeenCalledTimes(1);
//   });

//   it('error propagation: HTTP 503 bubbles to hook error', async () => {
//   const qc = createClient();
//     const wrapper = createWrapper(qc);
//   const mock = vi.mocked(searchCourseTree);
//   mock.mockRejectedValueOnce(new Error('HTTP 503'));

//     const { result } = renderHook(
//       () => useCourseTree('server down', { mode: 'submit', minLength: 2, retry: false }),
//       { wrapper }
//     );

//     await waitFor(() => {
//       expect(result.current.isError).toBe(true);
//     });
//     expect(result.current.error?.message).toContain('503');
//   });
// });
