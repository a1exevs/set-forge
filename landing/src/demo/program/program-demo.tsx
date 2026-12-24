import { type SortableHandle, SortableList, type WorkoutExercise } from '@set-forge/ui';
import type { Translate } from '@set-forge/ui/lib';
import type { FC, ReactNode } from 'react';

import classes from './program-demo.module.css';
import ProgramRow from './program-row-logic-layer';
import type { DemoTexts } from '../../texts/texts';
import type { ExerciseNumbers } from '../demo-state';

type Props = {
  t: Translate;
  texts: DemoTexts;
  program: WorkoutExercise[];
  /** A set is logged already: a change waits for the next workout. */
  isTraining: boolean;
  onMove: (from: number, to: number) => void;
  onStep: (from: number, to: number, button: HTMLElement) => void;
  onChange: (id: string, numbers: Partial<ExerciseNumbers>) => void;
};

const ProgramDemo: FC<Props> = ({ t, texts, program, isTraining, onMove, onStep, onChange }) => (
  <div className={classes.program}>
    <h3 className={classes.name}>{texts.programName}</h3>
    <SortableList
      itemIds={program.map(({ id }: WorkoutExercise) => id)}
      onMove={onMove}
      renderItem={(_id: string, index: number, handle: SortableHandle): ReactNode => {
        const exercise = program[index];
        return exercise ? (
          <ProgramRow
            t={t}
            exercise={exercise}
            index={index}
            isLast={index === program.length - 1}
            handle={handle}
            onStep={onStep}
            onChange={onChange}
          />
        ) : null;
      }}
    />
    {isTraining && <p className={classes.note}>{texts.programWaits}</p>}
  </div>
);

export default ProgramDemo;
