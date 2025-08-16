import { describe, it, expect, vi, beforeEach } from 'vitest';
import { searchCourseTree } from './courseApi';
import type { CourseItem } from '../types';

// Mock the fetch function globally
const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

function mockFetchSuccess(payload: unknown) {
  mockFetch.mockResolvedValue({
    ok: true,
    json: async () => payload,
  } as Response);
}

function mockFetchFailure(status = 500) {
  mockFetch.mockResolvedValue({
    ok: false,
    status,
  } as unknown as Response);
}

describe('searchCourseTree (live API client)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns [] and does not call fetch when query length < minLength (default=2)', async () => {
    const out = await searchCourseTree('a'); // length 1
    expect(out).toEqual([]);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('respects custom minLength option and skips fetch', async () => {
    const out = await searchCourseTree('abc', { minLength: 4 });
    expect(out).toEqual([]);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('encodes query and calls the expected URL', async () => {
    const data: CourseItem[] = [];
    mockFetchSuccess(data);

    const query = 'test query with spaces & symbols';
    await searchCourseTree(query);

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const calledUrl = (mockFetch.mock.calls[0]?.[0] as string) ?? '';
    expect(calledUrl).toBe(
      `https://coursetreesearch-service-sandbox.dev.tophat.com/?query=${encodeURIComponent(query.trim())}`
    );
  });

  it('passes the AbortSignal through to fetch', async () => {
    mockFetchSuccess([]);
    const controller = new AbortController();
    await searchCourseTree('valid', { signal: controller.signal });
    const fetchInit = (mockFetch.mock.calls[0]?.[1] as RequestInit) ?? {};
    expect(fetchInit.signal).toBe(controller.signal);
  });

  it('filters the payload to valid CourseItem objects via type guard', async () => {
    const payload = [
      { id: 1, name: 'A', parent_id: 0 }, // valid
      { id: 2, name: 'B', parent_id: 1 }, // valid
      { id: 'x', name: 'bad', parent_id: 0 }, // invalid id
      { id: 3, name: 123, parent_id: 0 }, // invalid name
      { id: 4, parent_id: 0 }, // missing name
    ];
    mockFetchSuccess(payload);

    const out = await searchCourseTree('ok');
    expect(out).toEqual< CourseItem[] >([
      { id: 1, name: 'A', parent_id: 0 },
      { id: 2, name: 'B', parent_id: 1 },
    ]);
  });

  it('returns [] if the response JSON is not an array', async () => {
    mockFetchSuccess({ message: 'not an array' });
    const out = await searchCourseTree('ok');
    expect(out).toEqual([]);
  });

  it('throws on non-OK HTTP responses', async () => {
    mockFetchFailure(503);
    await expect(searchCourseTree('server down')).rejects.toThrow('HTTP 503');
  });
});
