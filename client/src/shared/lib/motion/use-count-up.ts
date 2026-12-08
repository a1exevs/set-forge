import { useEffect, useState } from 'react';

import { usePrefersReducedMotion } from './use-prefers-reduced-motion';

const DEFAULT_DURATION_MS = 900;

// Fast at first, slow at the end: the number settles instead of stopping dead
const easeOutCubic = (progress: number): number => 1 - (1 - progress) ** 3;

/** A number growing from 0 to `target`, again from 0 whenever the target changes; under reduced motion it is the target at once. */
export function useCountUp(target: number, durationMs: number = DEFAULT_DURATION_MS): number {
  const reducedMotion = usePrefersReducedMotion();
  const [value, setValue] = useState<number>(reducedMotion ? target : 0);

  useEffect(() => {
    if (reducedMotion || durationMs <= 0) {
      setValue(target);
      return undefined;
    }

    let request = 0;
    let startedAt: number | null = null;
    const step = (now: number): void => {
      startedAt ??= now;
      const progress = Math.min(1, (now - startedAt) / durationMs);
      setValue(target * easeOutCubic(progress));
      if (progress < 1) {
        request = window.requestAnimationFrame(step);
      }
    };
    request = window.requestAnimationFrame(step);

    return (): void => window.cancelAnimationFrame(request);
  }, [target, durationMs, reducedMotion]);

  return value;
}
