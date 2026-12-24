import { Button, type SortableHandle, SortableList, type WorkoutExercise } from '@set-forge/ui';
import type { Translate } from '@set-forge/ui/lib';
import { Plus } from 'lucide-react';
import type { FC, ReactNode } from 'react';

import { addButtonId, PROGRAM_STATUS_ID } from './element-ids';
import classes from './program-demo.module.css';
import ProgramRow from './program-row-logic-layer';
import type { DemoTexts } from '../../texts/texts';
import type { ExerciseNumbers } from '../demo-state';

type Props = {
  t: Translate;
  texts: DemoTexts;
  program: WorkoutExercise[];
  spare: WorkoutExercise[];
  /** Whether the running workout has another program (`behind`) or this one; `idle` while none is running. */
  status: 'idle' | 'behind' | 'followed';
  onMove: (from: number, to: number) => void;
  onStep: (from: number, to: number, button: HTMLElement) => void;
  onRemove: (id: string) => void;
  onAdd: (id: string) => void;
  onReforge: () => void;
  onChange: (id: string, numbers: Partial<ExerciseNumbers>) => void;
};

const ProgramDemo: FC<Props> = ({
  t,
  texts,
  program,
  spare,
  status,
  onMove,
  onStep,
  onRemove,
  onAdd,
  onReforge,
  onChange,
}) => (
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
            isOnly={program.length === 1}
            handle={handle}
            onStep={onStep}
            onRemove={onRemove}
            onChange={onChange}
          />
        ) : null;
      }}
    />
    {spare.length > 0 && (
      <div className={classes.spare}>
        {spare.map(({ id, name }: WorkoutExercise) => (
          <Button key={id} id={addButtonId(id)} variant="secondary" onClick={(): void => onAdd(id)}>
            <Plus aria-hidden />
            {name}
          </Button>
        ))}
      </div>
    )}
    <div className={classes.status}>
      <p id={PROGRAM_STATUS_ID} className={classes.note} role="status" tabIndex={-1}>
        {status === 'behind' && texts.programBehind}
        {status === 'followed' && texts.programFollowed}
      </p>
      {status === 'behind' && <Button onClick={onReforge}>{texts.reforge}</Button>}
    </div>
  </div>
);

export default ProgramDemo;
