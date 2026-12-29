import { hasRemainingSets, isExerciseComplete } from '@set-forge/ui';
import { isDoubleTap, usePrefersReducedMotion } from '@set-forge/ui/lib';
import { type PointerEvent, useEffect, useRef, useState } from 'react';

import { useDemo } from './demo-provider';
import { strike } from '../lib/sparks';

const CHECK_SHOWN_MS = 1000;

type SetLog = {
  /** The exercise whose last set has just been logged. */
  justCompleted: string | null;
  onTap: (id: string) => void;
  onPointerDown: (event: PointerEvent) => void;
  onKeyDown: () => void;
};

/** Logs a set of the page's workout by a double tap, with sparks where the pointer struck. */
export function useSetLog(): SetLog {
  const { state, dispatch } = useDemo();
  const reducedMotion = usePrefersReducedMotion();
  const lastTaps = useRef(new Map<string, number>());
  const lastPointer = useRef<{ x: number; y: number } | null>(null);
  const [justCompleted, setJustCompleted] = useState<string | null>(null);

  useEffect(() => {
    if (justCompleted === null) {
      return undefined;
    }
    const timer = setTimeout((): void => setJustCompleted(null), CHECK_SHOWN_MS);
    return (): void => clearTimeout(timer);
  }, [justCompleted]);

  const onTap = (id: string): void => {
    const now = Date.now();
    if (!isDoubleTap(lastTaps.current.get(id), now)) {
      lastTaps.current.set(id, now);
      return;
    }
    lastTaps.current.delete(id);

    const exercise = state.workout.find(candidate => candidate.id === id);
    if (!exercise || !hasRemainingSets(exercise)) {
      return;
    }
    dispatch({ type: 'logSet', id, at: now });
    if (isExerciseComplete({ ...exercise, completedSets: exercise.completedSets + 1 })) {
      setJustCompleted(id);
    }
    if (!reducedMotion && lastPointer.current) {
      strike(lastPointer.current, 'scale');
    }
  };

  return {
    justCompleted,
    onTap,
    onPointerDown: ({ clientX, clientY }) => {
      lastPointer.current = { x: clientX, y: clientY };
    },
    onKeyDown: () => {
      lastPointer.current = null;
    },
  };
}
