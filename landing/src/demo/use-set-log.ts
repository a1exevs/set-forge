import { hasRemainingSets } from '@set-forge/ui';
import { useStrike } from '@set-forge/ui/lib';

import { useDemo } from './demo-provider';

type SetLog = Pick<ReturnType<typeof useStrike>, 'onPointerDown' | 'onKeyDown'> & {
  onLogSet: (id: string) => void;
};

/** Logs a set of the page's workout with sparks where the pointer struck. */
export function useSetLog(sparks: Parameters<typeof useStrike>[0]): SetLog {
  const { state, dispatch } = useDemo();
  const { onPointerDown, onKeyDown, throwSparks } = useStrike(sparks);

  const onLogSet = (id: string): void => {
    const exercise = state.workout.find(candidate => candidate.id === id);
    if (!exercise || !hasRemainingSets(exercise)) {
      return;
    }
    dispatch({ type: 'logSet', id, at: Date.now() });
    throwSparks();
  };

  return { onLogSet, onPointerDown, onKeyDown };
}
