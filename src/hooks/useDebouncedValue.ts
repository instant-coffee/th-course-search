import { useEffect, useRef, useState } from 'react';

/**
 * Lightweight, generic debounce hook.
 * Returns a debounced version of `value` that updates after `delayMs` of inactivity.
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState<T>(value);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setDebounced(value), Math.max(0, delayMs));
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [value, delayMs]);

  return debounced;
}