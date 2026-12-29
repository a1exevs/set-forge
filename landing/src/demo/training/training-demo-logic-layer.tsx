import { formatNumber } from '@set-forge/ui/lib';
import { type FC, useRef } from 'react';

import TrainingDemo from './training-demo';
import { useDemo } from '../demo-provider';
import { liftedTotal, setsProgress } from '../demo-state';
import LiveArea from '../live-area/live-area';
import { setsDoneText } from '../sets-done-text';
import { useSetLog } from '../use-set-log';

const TrainingDemoLogicLayer: FC = () => {
  const { state, dispatch, t, language, texts } = useDemo();
  const { justCompleted, onTap, onPointerDown, onKeyDown } = useSetLog();
  const cards = useRef<HTMLDivElement>(null);
  const progress = setsProgress(state.workout);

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
        justCompleted={justCompleted}
        isFinished={state.finishedAt !== null}
        onTap={onTap}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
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
