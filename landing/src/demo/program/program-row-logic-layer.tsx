import type { SortableHandle, WorkoutExercise } from '@set-forge/ui';
import type { Translate } from '@set-forge/ui/lib';
import { type FC, useState } from 'react';

import ProgramRow, { type NumberFieldsProps } from './program-row';
import type { ExerciseNumbers } from '../demo-state';

type Props = {
  t: Translate;
  exercise: WorkoutExercise;
  index: number;
  isLast: boolean;
  /** The last exercise left stays in the program. */
  isOnly: boolean;
  handle: SortableHandle;
  onStep: (from: number, to: number, button: HTMLElement) => void;
  onRemove: (id: string) => void;
  onChange: (id: string, numbers: Partial<ExerciseNumbers>) => void;
};

const MINIMUM: ExerciseNumbers = { weight: 0, reps: 1, sets: 1 };
/** Nobody lifts more: a slip of the finger never gets into the program or its file. */
const MAXIMUM = 9999;

const ProgramRowLogicLayer: FC<Props> = ({
  t,
  exercise,
  index,
  isLast,
  isOnly,
  handle,
  onStep,
  onRemove,
  onChange,
}) => {
  // What is typed, valid or not; the program takes only a valid number
  const [typed, setTyped] = useState<NumberFieldsProps['values']>({
    weight: exercise.weight,
    reps: exercise.reps,
    sets: exercise.sets,
  });
  const isValid = (field: keyof ExerciseNumbers, value: number | null): value is number =>
    value !== null && value >= MINIMUM[field] && value <= MAXIMUM;

  return (
    <ProgramRow
      t={t}
      exercise={exercise}
      index={index}
      isLast={isLast}
      isOnly={isOnly}
      handle={handle}
      values={typed}
      errors={{
        weight: isValid('weight', typed.weight) ? undefined : t('workoutListForm.errors.weightInvalid'),
        reps: isValid('reps', typed.reps) ? undefined : t('workoutListForm.errors.repsInvalid'),
        sets: isValid('sets', typed.sets) ? undefined : t('workoutListForm.errors.setsInvalid'),
      }}
      onNumberChange={(field: keyof ExerciseNumbers, value: number | null): void => {
        setTyped(previous => ({ ...previous, [field]: value }));
        if (isValid(field, value)) {
          onChange(exercise.id, { [field]: value });
        }
      }}
      onStep={onStep}
      onRemove={onRemove}
    />
  );
};

export default ProgramRowLogicLayer;
