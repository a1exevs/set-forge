import { IconButton, muscleGroupLabel, NumericField, type SortableHandle, type WorkoutExercise } from '@set-forge/ui';
import type { Translate } from '@set-forge/ui/lib';
import { ChevronDown, ChevronUp, GripVertical, X } from 'lucide-react';
import type { FC, MouseEvent } from 'react';

import { removeButtonId } from './element-ids';
import classes from './program-demo.module.css';
import type { ExerciseNumbers } from '../demo-state';

export type NumberFieldsProps = {
  values: Record<keyof ExerciseNumbers, number | null>;
  errors: Record<keyof ExerciseNumbers, string | undefined>;
  onNumberChange: (field: keyof ExerciseNumbers, value: number | null) => void;
};

type Props = NumberFieldsProps & {
  t: Translate;
  exercise: WorkoutExercise;
  index: number;
  isLast: boolean;
  /** The last exercise left stays in the program. */
  isOnly: boolean;
  handle: SortableHandle;
  onStep: (from: number, to: number, button: HTMLElement) => void;
  onRemove: (id: string) => void;
};

const ProgramRow: FC<Props> = ({
  t,
  exercise,
  index,
  isLast,
  isOnly,
  handle,
  values,
  errors,
  onNumberChange,
  onStep,
  onRemove,
}) => (
  <div className={classes.row} role="group" aria-label={exercise.name}>
    <div className={classes.head}>
      <button
        type="button"
        ref={handle.ref}
        className={classes.grip}
        tabIndex={-1}
        aria-label={t('workoutListForm.dragExercise')}
        {...handle.listeners}
      >
        <GripVertical aria-hidden />
      </button>
      <div className={classes.title}>
        <h4 className={classes.exercise}>{exercise.name}</h4>
        <span className={classes.group}>{muscleGroupLabel(exercise.muscleGroup, t)}</span>
      </div>
      <IconButton
        aria-label={t('workoutListForm.moveExerciseUp')}
        aria-disabled={index === 0}
        onClick={(event: MouseEvent<HTMLButtonElement>): void => onStep(index, index - 1, event.currentTarget)}
      >
        <ChevronUp aria-hidden />
      </IconButton>
      <IconButton
        aria-label={t('workoutListForm.moveExerciseDown')}
        aria-disabled={isLast}
        onClick={(event: MouseEvent<HTMLButtonElement>): void => onStep(index, index + 1, event.currentTarget)}
      >
        <ChevronDown aria-hidden />
      </IconButton>
      <IconButton
        id={removeButtonId(exercise.id)}
        aria-label={t('workoutListForm.removeExercise')}
        aria-disabled={isOnly}
        onClick={(): void => onRemove(exercise.id)}
      >
        <X aria-hidden />
      </IconButton>
    </div>
    <div className={classes.numbers}>
      <NumericField
        label={t('workoutListForm.weightLabel')}
        id={`weight-${exercise.id}`}
        variant="decimal"
        size="sm"
        value={values.weight}
        error={errors.weight}
        onChange={(value: number | null): void => onNumberChange('weight', value)}
      />
      <NumericField
        label={t('exercise.reps')}
        id={`reps-${exercise.id}`}
        variant="integer"
        size="sm"
        value={values.reps}
        error={errors.reps}
        onChange={(value: number | null): void => onNumberChange('reps', value)}
      />
      <NumericField
        label={t('exercise.sets')}
        id={`sets-${exercise.id}`}
        variant="integer"
        size="sm"
        value={values.sets}
        error={errors.sets}
        onChange={(value: number | null): void => onNumberChange('sets', value)}
      />
    </div>
  </div>
);

export default ProgramRow;
