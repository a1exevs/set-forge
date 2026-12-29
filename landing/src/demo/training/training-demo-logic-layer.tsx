import { getExerciseInTurn } from '@set-forge/ui';
import { formatNumber } from '@set-forge/ui/lib';
import { type FC, useEffect, useRef } from 'react';

import TrainingDemo from './training-demo';
import { useDemo } from '../demo-provider';
import { liftedTotal, setsProgress } from '../demo-state';
import LiveArea from '../live-area/live-area';
import { setsDoneText } from '../sets-done-text';
import { useSetLog } from '../use-set-log';

const TrainingDemoLogicLayer: FC = () => {
  const { state, dispatch, t, language, texts } = useDemo();
  const { onLogSet, onPointerDown, onKeyDown } = useSetLog('training');
  const cards = useRef<HTMLDivElement>(null);
  const forging = useRef<HTMLDivElement>(null);
  const isForgedHere = state.finishedIn === 'training';
  const progress = setsProgress(state.workout);

  // The item is forged under the cards: on a phone that is out of sight
  useEffect((): void => {
    if (isForgedHere) {
      forging.current?.scrollIntoView({ block: 'start' });
    }
  }, [isForgedHere]);

  return (
    <LiveArea>
      <TrainingDemo
        t={t}
        language={language}
        texts={texts}
        workout={state.workout}
        liftedText={formatNumber(liftedTotal(state.workout), language)}
        progress={progress}
        progressText={setsDoneText(texts.setsDone, progress)}
        finishedAt={state.finishedAt}
        isForgedHere={isForgedHere}
        inTurnId={getExerciseInTurn(state.workout)}
        onLogSet={onLogSet}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        onRestart={(): void => {
          dispatch({ type: 'restart' });
          cards.current?.focus({ preventScroll: true });
          // Up to the total over the cards: the header and the total stick, and would cover the first card
          cards.current?.parentElement?.scrollIntoView({ block: 'start' });
        }}
        cardsRef={cards}
        forgingRef={forging}
      />
    </LiveArea>
  );
};

export default TrainingDemoLogicLayer;
