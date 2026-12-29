import { type FC, useEffect, useRef } from 'react';

import ProgramDemo from './program-demo';
import { useDemo } from '../demo-provider';
import { addButtonId, PROGRAM_STATUS_ID, removeButtonId } from './element-ids';
import { type DemoState, type ExerciseNumbers, isWorkoutBehind } from '../demo-state';
import LiveArea from '../live-area/live-area';

const programStatus = (state: DemoState): 'idle' | 'behind' | 'followed' => {
  if (state.startedAt === null || state.finishedAt !== null) {
    return 'idle';
  }
  return isWorkoutBehind(state) ? 'behind' : 'followed';
};

const ProgramDemoLogicLayer: FC = () => {
  const { state, dispatch, t, texts } = useDemo();
  const nextFocus = useRef<(() => HTMLElement | null) | null>(null);

  // The browser drops the focus of a button that moves with its row or leaves with it
  useEffect((): void => {
    nextFocus.current?.()?.focus();
    nextFocus.current = null;
  }, [state.program, state.workout]);

  const focusNext = (id: string): void => {
    nextFocus.current = (): HTMLElement | null => document.getElementById(id);
  };

  const move = (from: number, to: number): void => dispatch({ type: 'move', from, to });

  return (
    <LiveArea>
      <ProgramDemo
        t={t}
        texts={texts}
        program={state.program}
        spare={state.spare}
        status={programStatus(state)}
        onMove={move}
        onStep={(from: number, to: number, button: HTMLElement): void => {
          // An arrow at the end of its range is only `aria-disabled`: the focus would wait for the next change
          if (to < 0 || to >= state.program.length) {
            return;
          }
          nextFocus.current = (): HTMLElement => button;
          move(from, to);
        }}
        onRemove={(id: string): void => {
          focusNext(addButtonId(id));
          dispatch({ type: 'remove', id });
        }}
        onAdd={(id: string): void => {
          focusNext(removeButtonId(id));
          dispatch({ type: 'add', id });
        }}
        onReforge={(): void => {
          focusNext(PROGRAM_STATUS_ID);
          dispatch({ type: 'reforge', at: Date.now() });
        }}
        onChange={(id: string, numbers: Partial<ExerciseNumbers>): void => dispatch({ type: 'change', id, numbers })}
      />
    </LiveArea>
  );
};

export default ProgramDemoLogicLayer;
