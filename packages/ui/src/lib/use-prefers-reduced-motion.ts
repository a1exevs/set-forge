'use client';

import { useEffect, useState } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const matchReducedMotion = (): MediaQueryList | null =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(REDUCED_MOTION_QUERY)
    : null;

/** Whether the device asks for reduced motion; follows the setting when it changes. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => matchReducedMotion()?.matches ?? false);

  useEffect(() => {
    const query = matchReducedMotion();
    if (!query) {
      return undefined;
    }
    const handleChange = (event: MediaQueryListEvent): void => setReduced(event.matches);
    setReduced(query.matches);
    query.addEventListener('change', handleChange);
    return (): void => query.removeEventListener('change', handleChange);
  }, []);

  return reduced;
}
