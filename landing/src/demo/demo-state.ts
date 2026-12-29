import { hasRemainingSets, isExerciseComplete, type WorkoutExercise, type WorkoutSessionExercise } from '@set-forge/ui';
import { moveItem } from '@set-forge/ui/lib';

export type FinishedWorkout = {
  exercises: WorkoutSessionExercise[];
  startedAt: number;
  finishedAt: number;
};

export type HeadStart = Partial<Record<string, number>>;

/** Where on the page a set is logged. */
export type DemoPlace = 'phone' | 'training';

export type DemoState = {
  program: WorkoutExercise[];
  /** The exercises out of the program, ready to be put in. */
  spare: WorkoutExercise[];
  /** The sets logged before the visitor's first one, by exercise: the metal is hot when the page opens. */
  headStart: HeadStart;
  /** The workout by the program: it follows the program until its first set is logged. */
  workout: WorkoutSessionExercise[];
  startedAt: number | null;
  finishedAt: number | null;
  /** Where the last set was logged; null when the changed program has ended the workout. */
  finishedIn: DemoPlace | null;
  /** The finished workouts of this visit, the latest first. */
  history: FinishedWorkout[];
};

export type ExerciseNumbers = Pick<WorkoutExercise, 'weight' | 'reps' | 'sets'>;

export type DemoAction =
  | { type: 'change'; id: string; numbers: Partial<ExerciseNumbers> }
  | { type: 'move'; from: number; to: number }
  | { type: 'remove' | 'add'; id: string }
  | { type: 'logSet'; id: string; at: number; place: DemoPlace }
  | { type: 'reforge'; at: number }
  | { type: 'restart' };

/** At least one set of every exercise is left to the visitor. */
const workoutBy = (program: WorkoutExercise[], headStart: HeadStart = {}): WorkoutSessionExercise[] =>
  program.map(exercise => ({
    ...exercise,
    sourceExerciseId: exercise.id,
    completedSets: Math.max(0, Math.min(headStart[exercise.id] ?? 0, exercise.sets - 1)),
  }));

type Start = Pick<DemoState, 'program' | 'spare'> & { headStart?: HeadStart };

export const startDemo = ({ program, spare, headStart = {} }: Start): DemoState => ({
  program,
  spare,
  headStart,
  workout: workoutBy(program, headStart),
  startedAt: null,
  finishedAt: null,
  finishedIn: null,
  history: [],
});

const withProgram = (state: DemoState, program: WorkoutExercise[], spare = state.spare): DemoState =>
  state.startedAt === null
    ? { ...state, program, spare, workout: workoutBy(program, state.headStart) }
    : { ...state, program, spare };

/** Takes the exercise from one list and puts it at the end of the other; a program keeps at least one exercise. */
function transfer(state: DemoState, id: string, to: 'program' | 'spare'): DemoState {
  const { program, spare } = state;
  const exercise = (to === 'spare' ? program : spare).find(candidate => candidate.id === id);
  if (!exercise || (to === 'spare' && program.length === 1)) {
    return state;
  }
  const without = (list: WorkoutExercise[]): WorkoutExercise[] => list.filter(candidate => candidate !== exercise);
  return to === 'spare'
    ? withProgram(state, without(program), [...spare, exercise])
    : withProgram(state, [...program, exercise], without(spare));
}

function finish(state: DemoState & { startedAt: number }, at: number, finishedIn: DemoPlace | null): DemoState {
  const { workout, startedAt, history } = state;
  return {
    ...state,
    finishedAt: at,
    finishedIn,
    history: [{ exercises: workout, startedAt, finishedAt: at }, ...history],
  };
}

/** The running workout by the changed program: an exercise that stays keeps its sets, up to the new number of them. */
function reforge(state: DemoState, at: number): DemoState {
  const logged = new Map(state.workout.map(({ id, completedSets }) => [id, completedSets]));
  const workout = workoutBy(state.program).map(exercise => ({
    ...exercise,
    completedSets: Math.min(logged.get(exercise.id) ?? 0, exercise.sets),
  }));
  const reforged = { ...state, workout };
  return state.startedAt !== null && workout.every(isExerciseComplete)
    ? finish({ ...reforged, startedAt: state.startedAt }, at, null)
    : reforged;
}

function logSet(state: DemoState, id: string, at: number, place: DemoPlace): DemoState {
  const exercise = state.workout.find(candidate => candidate.id === id);
  if (!exercise || !hasRemainingSets(exercise)) {
    return state;
  }
  const workout = state.workout.map(candidate =>
    candidate === exercise ? { ...exercise, completedSets: exercise.completedSets + 1 } : candidate,
  );
  const started = { ...state, workout, startedAt: state.startedAt ?? at };
  return workout.every(isExerciseComplete) ? finish(started, at, place) : started;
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
    case 'remove':
      return transfer(state, action.id, 'spare');
    case 'add':
      return transfer(state, action.id, 'program');
    case 'reforge':
      return reforge(state, action.at);
    case 'logSet':
      return logSet(state, action.id, action.at, action.place);
    case 'restart':
      return { ...startDemo({ program: state.program, spare: state.spare }), history: state.history };
  }
}

/** Whether the running workout has another program than the one above it. */
export const isWorkoutBehind = ({ program, workout, startedAt, finishedAt }: DemoState): boolean =>
  startedAt !== null &&
  finishedAt === null &&
  (program.length !== workout.length ||
    program.some(({ id, weight, reps, sets }, index) => {
      const trained = workout[index];
      return trained?.id !== id || trained.weight !== weight || trained.reps !== reps || trained.sets !== sets;
    }));

/** Every logged set lifts its weight as many times as it has reps. */
export const liftedTotal = (workout: WorkoutSessionExercise[]): number =>
  workout.reduce((total, { weight, reps, completedSets }) => total + weight * reps * completedSets, 0);

export type SetsProgress = { done: number; count: number };

/** How many sets of the workout are logged, of how many. */
export const setsProgress = (workout: WorkoutSessionExercise[]): SetsProgress => ({
  done: workout.reduce((total, { completedSets }) => total + completedSets, 0),
  count: workout.reduce((total, { sets }) => total + sets, 0),
});

/** Whole minutes of the workout, at least one. */
export const minutesOf = ({ startedAt, finishedAt }: FinishedWorkout): number =>
  Math.max(1, Math.round((finishedAt - startedAt) / 60_000));
