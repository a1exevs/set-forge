'use client';

import { type PointerEvent, useCallback, useRef } from 'react';

import { type SparkKind, strike } from './sparks';
import { usePrefersReducedMotion } from './use-prefers-reduced-motion';

type Strike = {
  /** Both go on the area that is struck: they remember where the pointer came down, and that a key has no place. */
  onPointerDown: (event: PointerEvent) => void;
  onKeyDown: () => void;
  /** Sparks from that place; none from the keyboard and none under reduced motion. */
  throwSparks: () => void;
};

export function useStrike(kind: SparkKind): Strike {
  const reducedMotion = usePrefersReducedMotion();
  const place = useRef<{ x: number; y: number } | null>(null);

  const onPointerDown = useCallback(({ clientX, clientY }: PointerEvent): void => {
    place.current = { x: clientX, y: clientY };
  }, []);
  const onKeyDown = useCallback((): void => {
    place.current = null;
  }, []);
  const throwSparks = useCallback((): void => {
    if (!reducedMotion && place.current) {
      strike(place.current, kind);
    }
  }, [kind, reducedMotion]);

  return { onPointerDown, onKeyDown, throwSparks };
}
