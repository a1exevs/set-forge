import { hasRemainingSets, isExerciseComplete, type WorkoutExercise, type WorkoutSessionExercise } from '@set-forge/ui';
import { moveItem } from '@set-forge/ui/lib';

export type DemoState = {
  program: WorkoutExercise[];
  /** The workout by the program: it follows the program until its first set is logged. */
  workout: WorkoutSessionExercise[];
  startedAt: number | null;
  finishedAt: number | null;
};

export type ExerciseNumbers = Pick<WorkoutExercise, 'weight' | 'reps' | 'sets'>;

export type DemoAction =
  | { type: 'change'; id: string; numbers: Partial<ExerciseNumbers> }
  | { type: 'move'; from: number; to: number }
  | { type: 'logSet'; id: string; at: number }
  | { type: 'restart' };

const workoutBy = (program: WorkoutExercise[]): WorkoutSessionExercise[] =>
  program.map(exercise => ({ ...exercise, sourceExerciseId: exercise.id, completedSets: 0 }));

export const startDemo = (program: WorkoutExercise[]): DemoState => ({
  program,
  workout: workoutBy(program),
  startedAt: null,
  finishedAt: null,
});

const withProgram = (state: DemoState, program: WorkoutExercise[]): DemoState =>
  state.startedAt === null ? startDemo(program) : { ...state, program };

function logSet(state: DemoState, id: string, at: number): DemoState {
  const exercise = state.workout.find(candidate => candidate.id === id);
  if (!exercise || !hasRemainingSets(exercise)) {
    return state;
  }
  const workout = state.workout.map(candidate =>
    candidate === exercise ? { ...exercise, completedSets: exercise.completedSets + 1 } : candidate,
  );
  return {
    ...state,
    workout,
    startedAt: state.startedAt ?? at,
    finishedAt: workout.every(isExerciseComplete) ? at : null,
  };
}

export function reduceDemo(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case 'change':
      return withProgram(
        state,
        state.program.map(exercise => (exercise.id === action.id ? { ...exercise, ...action.numbers } : exercise)),
      );
    case 'move':
      return withProgram(state, moveItem(state.program, action.from, action.to));
    case 'logSet':
      return logSet(state, action.id, action.at);
    case 'restart':
      return startDemo(state.program);
  }
}

/** Every logged set lifts its weight as many times as it has reps. */
export const liftedTotal = (workout: WorkoutSessionExercise[]): number =>
  workout.reduce((total, { weight, reps, completedSets }) => total + weight * reps * completedSets, 0);

/** Whole minutes of the workout, at least one. */
export const minutesOf = ({ startedAt, finishedAt }: DemoState): number =>
  Math.max(1, Math.round(((finishedAt ?? 0) - (startedAt ?? 0)) / 60_000));
