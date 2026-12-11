import type { UpdateExerciseDto, WorkoutExercise } from '@entities/workout-exercise/@x/workout-list';

export interface WorkoutList {
  id: string;
  name: string;
  description: string;
  exercises: WorkoutExercise[];
  createdAt: string;
  lastUsedAt: string | null;
}

export type CreateWorkoutListDto = {
  name: string;
  description: string;
  exercises: Omit<WorkoutExercise, 'id'>[];
};

export type UpdateWorkoutListDto = {
  name: string;
  description: string;
  exercises: UpdateExerciseDto[];
};

type WorkoutListExportItem = {
  name: string;
  description: string;
  exercises: Omit<WorkoutExercise, 'id'>[];
  createdAt?: string;
  lastUsedAt?: string | null;
};

export type WorkoutListsExportFile = {
  formatVersion: 1;
  app: 'set-forge';
  exportedAt: string;
  workoutLists: WorkoutListExportItem[];
};

export type ImportWorkoutListsResult = {
  importedCount: number;
  lists: WorkoutList[];
};
