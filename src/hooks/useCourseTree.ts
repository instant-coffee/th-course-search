import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { searchCourseTree } from '../services/courseApi';
import type { UseQueryResult } from '@tanstack/react-query';
import type { CourseItem } from '../types';
import { useDebouncedValue } from './useDebouncedValue';

export type UseCourseTreeMode = 'submit' | 'typeahead';

export interface UseCourseTreeOptions {
  /**
   * submit: fetch only when the caller updates `query` intentionally (e.g., on form submit)
   * typeahead: fetch as user types (debounced)
   */
  mode?: UseCourseTreeMode;
  /** Minimum characters required before a fetch is attempted */
  minLength?: number;
  /** Debounce window for typeahead mode */
  debounceMs?: number;
  /** React Query cache knobs */
  staleTime?: number;
  gcTime?: number;
  /** Number of automatic retries for transient errors */
  retry?: number | false;
}

export function useCourseTree(
  query: string,
  {
    mode = 'submit',
    minLength = 2,
    debounceMs = 300,
    staleTime = 60_000,
    gcTime = 5 * 60_000,
    retry = 2,
  }: UseCourseTreeOptions = {}
): UseQueryResult<CourseItem[], Error> & { effectiveQuery: string } {
  // Normalize once so queryKey aligns with API normalization
  const normalized = query.trim().toLowerCase();
  const debounced = mode === 'typeahead' ? useDebouncedValue(normalized, debounceMs) : normalized;
  const effectiveQuery = debounced;

  const enabled = effectiveQuery.length >= minLength && (mode === 'typeahead' || mode === 'submit');

  const result = useQuery<CourseItem[], Error>({
    queryKey: ['courseTree', effectiveQuery],
    queryFn: ({ signal }) => searchCourseTree(effectiveQuery, { signal, minLength }),
    enabled,
    staleTime,
    gcTime,
    retry,
  });

  return useMemo(() => ({ ...result, effectiveQuery }), [result, effectiveQuery]);
}