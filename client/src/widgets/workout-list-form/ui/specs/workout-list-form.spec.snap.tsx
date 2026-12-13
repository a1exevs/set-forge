import { render } from '@testing-library/react';
import type { ReactNode } from 'react';

import { t } from 'tests/common/translate';

import { type MuscleGroup, muscleGroupLabel, muscleGroups } from '@entities/workout-exercise';
import { ConfirmDialogProvider } from '@shared/ui';

import { exerciseErrorText } from '../../lib/exercise-error-text';
import type { ExerciseFormData } from '../../model/exercise-form-data';
import { type ExerciseNumericFieldKey, getExerciseNumericFieldError } from '../../model/exercise-numeric-validation';
import WorkoutListFormPresentation from '../workout-list-form';
import WorkoutListForm from '../workout-list-form-logic-layer';

jest.mock('@tanstack/react-router', () => ({
  Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

const mockOnSubmit = (): void => undefined;
const mockOnCancel = (): void => undefined;

const exercisesWithData: ExerciseFormData[] = [
  {
    tempId: 'temp-1',
    name: 'Bench Press',
    muscleGroup: 'chest',
    weight: 80,
    reps: 10,
    sets: 3,
  },
];

const initialDataSingleExercise = {
  id: 'list-1',
  name: 'Push Day',
  description: 'Chest focus',
  exercises: [
    {
      id: 'ex-1',
      name: 'Bench Press',
      muscleGroup: 'chest' as const,
      weight: 80,
      reps: 10,
      sets: 3,
    },
  ],
  createdAt: '2024-01-01T00:00:00Z',
  lastUsedAt: null,
};

const initialDataMultipleExercises = {
  id: 'list-2',
  name: 'Full Body',
  description: 'Chest, shoulders, triceps',
  exercises: [
    {
      id: 'ex-1',
      name: 'Bench Press',
      muscleGroup: 'chest' as const,
      weight: 80,
      reps: 10,
      sets: 3,
    },
    {
      id: 'ex-2',
      name: 'Overhead Press',
      muscleGroup: 'shoulders' as const,
      weight: 50,
      reps: 8,
      sets: 4,
    },
  ],
  createdAt: '2024-01-01T00:00:00Z',
  lastUsedAt: null,
};

describe('WorkoutListForm', () => {
  it('matches snapshot for create mode (empty)', () => {
    const { container } = render(
      <ConfirmDialogProvider>
        <WorkoutListForm mode="create" onSubmit={mockOnSubmit} onCancel={mockOnCancel} />
      </ConfirmDialogProvider>,
    );
    expect(container).toMatchSnapshot();
  });

  it('matches snapshot for create mode (with exercises)', () => {
    const { container } = render(
      <ConfirmDialogProvider>
        <WorkoutListFormPresentation
          t={t}
          muscleGroupOptions={muscleGroups.map((group: MuscleGroup) => ({
            value: group,
            label: muscleGroupLabel(group, t),
          }))}
          notFound={false}
          title="New Workout List"
          submitButtonText="Create List"
          submitProgress="idle"
          name="Push Day"
          description="Chest focus"
          exercises={exercisesWithData}
          onNameChange={(): void => undefined}
          onDescriptionChange={(): void => undefined}
          onAddExercise={(): void => undefined}
          onRemoveExercise={(): void => undefined}
          onUpdateExercise={(): void => undefined}
          onMoveExercise={(): void => undefined}
          onStepExercise={(): void => undefined}
          onSubmit={(): void => undefined}
          onCancel={(): void => undefined}
          submitAttempted={false}
          getExerciseNumericFieldError={(
            exercise: Pick<ExerciseFormData, 'weight' | 'reps' | 'sets'>,
            field: ExerciseNumericFieldKey,
          ): string | undefined => {
            const error = getExerciseNumericFieldError(exercise, field);
            return error === undefined ? undefined : exerciseErrorText(error, t);
          }}
          getServerFieldError={(): undefined => undefined}
        />
      </ConfirmDialogProvider>,
    );
    expect(container).toMatchSnapshot();
  });

  it('matches snapshot for edit mode (single exercise)', () => {
    const { container } = render(
      <ConfirmDialogProvider>
        <WorkoutListForm
          mode="edit"
          initialData={initialDataSingleExercise}
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      </ConfirmDialogProvider>,
    );
    expect(container).toMatchSnapshot();
  });

  it('matches snapshot for edit mode (multiple exercises)', () => {
    const { container } = render(
      <ConfirmDialogProvider>
        <WorkoutListForm
          mode="edit"
          initialData={initialDataMultipleExercises}
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      </ConfirmDialogProvider>,
    );
    expect(container).toMatchSnapshot();
  });

  it('matches snapshot for edit mode without initialData', () => {
    const { container } = render(
      <ConfirmDialogProvider>
        <WorkoutListForm mode="edit" onSubmit={mockOnSubmit} onCancel={mockOnCancel} />
      </ConfirmDialogProvider>,
    );
    expect(container).toMatchSnapshot();
  });
});
