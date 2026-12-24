import { hasRemainingSets } from '@set-forge/ui';
import { isDoubleTap, useStrike } from '@set-forge/ui/lib';
import { useRef } from 'react';

import { useDemo } from './demo-provider';

type SetLog = Pick<ReturnType<typeof useStrike>, 'onPointerDown' | 'onKeyDown'> & {
  onTap: (id: string) => void;
};

/** Logs a set of the page's workout by a double tap, with sparks where the pointer struck. */
export function useSetLog(sparks: Parameters<typeof useStrike>[0]): SetLog {
  const { state, dispatch } = useDemo();
  const { onPointerDown, onKeyDown, throwSparks } = useStrike(sparks);
  const lastTaps = useRef(new Map<string, number>());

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
    throwSparks();
  };

  return { onTap, onPointerDown, onKeyDown };
}
