import { type FC, useEffect, useRef } from 'react';

import ProgramDemo from './program-demo';
import { useDemo } from '../demo-provider';
import type { ExerciseNumbers } from '../demo-state';
import LiveArea from '../live-area/live-area';

const ProgramDemoLogicLayer: FC = () => {
  const { state, dispatch, t, texts } = useDemo();
  const steppedButton = useRef<HTMLElement | null>(null);

  // The browser drops the focus of a button that moves with its row
  useEffect((): void => {
    steppedButton.current?.focus();
    steppedButton.current = null;
  }, [state.program]);

  const move = (from: number, to: number): void => dispatch({ type: 'move', from, to });

  return (
    <LiveArea>
      <ProgramDemo
        t={t}
        texts={texts}
        program={state.program}
        isTraining={state.startedAt !== null}
        onMove={move}
        onStep={(from: number, to: number, button: HTMLElement): void => {
          steppedButton.current = button;
          move(from, to);
        }}
        onChange={(id: string, numbers: Partial<ExerciseNumbers>): void => dispatch({ type: 'change', id, numbers })}
      />
    </LiveArea>
  );
};

export default ProgramDemoLogicLayer;
