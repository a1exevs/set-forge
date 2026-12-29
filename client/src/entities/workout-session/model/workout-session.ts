import type { WorkoutSessionExercise } from '@entities/workout-session-exercise/@x/workout-session';

type SessionStatus = 'active' | 'completed';

export interface WorkoutSession {
  id: string;
  workoutListId: string | null;
  workoutListName: string;
  status: SessionStatus;
  startedAt: string;
  finishedAt: string | null;
  /** The place in the history, from 1; none while the workout is active. */
  historyNumber: number | null;
  exercises: WorkoutSessionExercise[];
}

export type WorkoutHistoryPage = {
  items: WorkoutSession[];
  total: number;
  hasMore: boolean;
};
