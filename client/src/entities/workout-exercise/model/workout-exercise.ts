import type { WorkoutExercise } from '@set-forge/ui';

export type UpdateExerciseDto = Omit<WorkoutExercise, 'id'> & Partial<Pick<WorkoutExercise, 'id'>>;
