import type { WorkoutSessionExercise } from '@entities/workout-session-exercise';

type Exercises = Pick<WorkoutSessionExercise, 'weight' | 'reps' | 'sets' | 'completedSets'>[];

export const getLoggedSets = (exercises: Exercises): number =>
  exercises.reduce((total, { completedSets }) => total + completedSets, 0);

/** In whole kilograms, of the sets that were logged. */
export const getLiftedWeight = (exercises: Exercises): number =>
  Math.round(exercises.reduce((total, { weight, reps, completedSets }) => total + weight * reps * completedSets, 0));

export const isWholeWorkout = (exercises: Exercises): boolean =>
  exercises.every(({ sets, completedSets }) => completedSets >= sets);
