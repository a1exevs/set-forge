import { hasRemainingSets, isExerciseComplete, type WorkoutExercise, type WorkoutSessionExercise } from '@set-forge/ui';
import { moveItem } from '@set-forge/ui/lib';

export type FinishedWorkout = {
  exercises: WorkoutSessionExercise[];
  startedAt: number;
  finishedAt: number;
};

export type DemoState = {
  program: WorkoutExercise[];
  /** The workout by the program: it follows the program until its first set is logged. */
  workout: WorkoutSessionExercise[];
  startedAt: number | null;
  finishedAt: number | null;
  /** The finished workouts of this visit, the latest first. */
  history: FinishedWorkout[];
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
  history: [],
});

const withProgram = (state: DemoState, program: WorkoutExercise[]): DemoState =>
  state.startedAt === null ? { ...state, program, workout: workoutBy(program) } : { ...state, program };

function finish(state: DemoState & { startedAt: number }, at: number): DemoState {
  const { workout, startedAt, history } = state;
  return { ...state, finishedAt: at, history: [{ exercises: workout, startedAt, finishedAt: at }, ...history] };
}

function logSet(state: DemoState, id: string, at: number): DemoState {
  const exercise = state.workout.find(candidate => candidate.id === id);
  if (!exercise || !hasRemainingSets(exercise)) {
    return state;
  }
  const workout = state.workout.map(candidate =>
    candidate === exercise ? { ...exercise, completedSets: exercise.completedSets + 1 } : candidate,
  );
  const started = { ...state, workout, startedAt: state.startedAt ?? at };
  return workout.every(isExerciseComplete) ? finish(started, at) : started;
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
      return { ...startDemo(state.program), history: state.history };
  }
}

/** Every logged set lifts its weight as many times as it has reps. */
export const liftedTotal = (workout: WorkoutSessionExercise[]): number =>
  workout.reduce((total, { weight, reps, completedSets }) => total + weight * reps * completedSets, 0);

/** Whole minutes of the workout, at least one. */
export const minutesOf = ({ startedAt, finishedAt }: FinishedWorkout): number =>
  Math.max(1, Math.round((finishedAt - startedAt) / 60_000));
