import { hasRemainingSets, isExerciseComplete } from '@set-forge/ui';
import { formatNumber, isDoubleTap, usePrefersReducedMotion } from '@set-forge/ui/lib';
import { type FC, type PointerEvent, useEffect, useRef, useState } from 'react';

import TrainingDemo from './training-demo';
import { strike } from '../../lib/sparks';
import { useDemo } from '../demo-provider';
import { liftedTotal } from '../demo-state';
import LiveArea from '../live-area/live-area';

const CHECK_SHOWN_MS = 1000;

const TrainingDemoLogicLayer: FC = () => {
  const { state, dispatch, t, language, texts } = useDemo();
  const reducedMotion = usePrefersReducedMotion();
  const cards = useRef<HTMLDivElement>(null);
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

  const handleTap = (id: string): void => {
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

  return (
    <LiveArea>
      <TrainingDemo
        t={t}
        language={language}
        texts={texts}
        workout={state.workout}
        liftedText={formatNumber(liftedTotal(state.workout), language)}
        justCompleted={justCompleted}
        isFinished={state.finishedAt !== null}
        onTap={handleTap}
        onPointerDown={({ clientX, clientY }: PointerEvent): void => {
          lastPointer.current = { x: clientX, y: clientY };
        }}
        onKeyDown={(): void => {
          lastPointer.current = null;
        }}
        onRestart={(): void => {
          dispatch({ type: 'restart' });
          cards.current?.focus();
        }}
        cardsRef={cards}
      />
    </LiveArea>
  );
};

export default TrainingDemoLogicLayer;
