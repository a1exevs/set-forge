import { hasRemainingSets } from '@set-forge/ui';
import { useStrike } from '@set-forge/ui/lib';

import { useDemo } from './demo-provider';
import type { DemoPlace } from './demo-state';
import { loadForging } from './forging/load-forging';

type SetLog = Pick<ReturnType<typeof useStrike>, 'onPointerDown' | 'onKeyDown'> & {
  onLogSet: (id: string) => void;
};

/** Sparks that are seen on the ground of the place. */
const SPARKS = { phone: 'ember', training: 'scale' } as const;

/** Logs a set of the page's workout with sparks where the pointer struck. */
export function useSetLog(place: DemoPlace): SetLog {
  const { state, dispatch } = useDemo();
  const { onPointerDown, onKeyDown, throwSparks } = useStrike(SPARKS[place]);

  const onLogSet = (id: string): void => {
    const exercise = state.workout.find(candidate => candidate.id === id);
    if (!exercise || !hasRemainingSets(exercise)) {
      return;
    }
    // Who logs a set may finish: the forging is ready by the last one.
    loadForging().catch(() => undefined);
    dispatch({ type: 'logSet', id, at: Date.now(), place });
    throwSparks();
  };

  return { onLogSet, onPointerDown, onKeyDown };
}
