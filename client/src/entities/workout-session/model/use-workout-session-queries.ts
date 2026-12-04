import {
  type InfiniteData,
  useInfiniteQuery,
  type UseInfiniteQueryResult,
  useMutation,
  type UseMutationResult,
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from '@tanstack/react-query';
import { useRef } from 'react';

import { hasRemainingSets } from '@entities/workout-session-exercise/@x/workout-session';

import type { WorkoutHistoryPage, WorkoutSession } from './workout-session';
import { workoutSessionQueryKeys } from './workout-session-query-keys';
import type { YearRecap } from './year-recap';
import {
  discardWorkoutSession,
  fetchActiveWorkoutSession,
  fetchWorkoutHistory,
  fetchYearRecap,
  finishWorkoutSession,
  incrementSessionProgress,
  resyncWorkoutSession,
  startWorkoutSession,
} from '../api/workout-session-api';

const HISTORY_PAGE_SIZE = 20;

const applyProgressIncrement = (session: WorkoutSession, exerciseId: string): WorkoutSession => ({
  ...session,
  exercises: session.exercises.map(exercise => {
    if (exercise.id !== exerciseId || !hasRemainingSets(exercise)) {
      return exercise;
    }
    return { ...exercise, completedSets: exercise.completedSets + 1 };
  }),
});

const getCachedSession = (
  qc: ReturnType<typeof useQueryClient>,
  workoutListId: string,
): WorkoutSession | null | undefined =>
  qc.getQueryData<WorkoutSession>(workoutSessionQueryKeys.forList(workoutListId)) ??
  qc.getQueryData<WorkoutSession | null>(workoutSessionQueryKeys.active(workoutListId));

/** Keep optimistic (or later) progress when a slower PATCH response would rewind the UI. */
const mergeSessionProgress = (current: WorkoutSession, incoming: WorkoutSession): WorkoutSession => ({
  ...incoming,
  status: incoming.status === 'completed' || current.status === 'completed' ? 'completed' : incoming.status,
  finishedAt: incoming.finishedAt ?? current.finishedAt,
  exercises: incoming.exercises.map(incomingExercise => {
    const currentExercise = current.exercises.find(exercise => exercise.id === incomingExercise.id);
    if (!currentExercise) {
      return incomingExercise;
    }
    return {
      ...incomingExercise,
      completedSets: Math.max(currentExercise.completedSets, incomingExercise.completedSets),
    };
  }),
});

const hasProgressBeyond = (current: WorkoutSession, baseline: WorkoutSession): boolean =>
  current.status === 'completed' ||
  current.exercises.some(exercise => {
    const base = baseline.exercises.find(item => item.id === exercise.id);
    return base != null && exercise.completedSets > base.completedSets;
  });

export function useActiveWorkoutSessionQuery(
  workoutListId: string,
  enabled = true,
): UseQueryResult<WorkoutSession | null> {
  return useQuery<WorkoutSession | null>({
    queryKey: workoutSessionQueryKeys.active(workoutListId),
    queryFn: () => fetchActiveWorkoutSession(workoutListId),
    enabled: enabled && workoutListId.length > 0,
  });
}

/** Infinite (offset-based) history of completed sessions, newest first. */
export function useWorkoutHistoryInfiniteQuery(
  enabled = true,
): UseInfiniteQueryResult<InfiniteData<WorkoutHistoryPage>> {
  return useInfiniteQuery({
    queryKey: workoutSessionQueryKeys.history(HISTORY_PAGE_SIZE),
    queryFn: ({ pageParam }) => fetchWorkoutHistory(HISTORY_PAGE_SIZE, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasMore ? allPages.reduce((count, page) => count + page.items.length, 0) : undefined,
    enabled,
  });
}

/** The recap of `year` counted in `timeZone`; refreshed together with the history. */
export function useYearRecapQuery(year: number, timeZone: string, enabled = true): UseQueryResult<YearRecap> {
  return useQuery<YearRecap>({
    queryKey: workoutSessionQueryKeys.recap(year, timeZone),
    queryFn: () => fetchYearRecap(year, timeZone),
    enabled,
  });
}

type IncrementProgressVars = { sessionId: string; workoutListId: string; exerciseId: string };

/** Snapshot taken in `onMutate` to roll the optimistic increment back on error. */
type IncrementProgressContext = { previous: WorkoutSession | undefined };

const syncSessionCaches = (
  qc: ReturnType<typeof useQueryClient>,
  workoutListId: string,
  session: WorkoutSession,
): void => {
  qc.setQueryData(workoutSessionQueryKeys.forList(workoutListId), session);
  qc.setQueryData(workoutSessionQueryKeys.active(workoutListId), session.status === 'active' ? session : null);
  qc.setQueryData(workoutSessionQueryKeys.detail(session.id), session);
};

export function useIncrementSessionProgressMutation(): UseMutationResult<
  WorkoutSession,
  Error,
  IncrementProgressVars,
  IncrementProgressContext
> {
  const qc = useQueryClient();
  // Serialize PATCHes so the server does not lose increments under rapid taps / slow network.
  const queueRef = useRef(Promise.resolve(undefined));

  return useMutation({
    mutationFn: ({ sessionId, exerciseId, workoutListId }: IncrementProgressVars) => {
      const run = async (): Promise<WorkoutSession> => {
        const cached = getCachedSession(qc, workoutListId);
        // Skip once the session is already completed (extra rapid taps / auto-finish).
        // Do not gate on completedSets — onMutate may already have raced ahead of this PATCH.
        if (cached?.status === 'completed') {
          return cached;
        }
        return incrementSessionProgress(sessionId, exerciseId);
      };

      const queued = queueRef.current.then(run, run);
      queueRef.current = queued.then(
        () => undefined,
        () => undefined,
      );
      return queued;
    },
    onMutate: async ({ workoutListId, exerciseId }) => {
      await qc.cancelQueries({ queryKey: workoutSessionQueryKeys.active(workoutListId) });

      const previous = getCachedSession(qc, workoutListId) ?? undefined;

      if (previous) {
        syncSessionCaches(qc, workoutListId, applyProgressIncrement(previous, exerciseId));
      }

      return { previous };
    },
    onSuccess: (updated, { workoutListId }) => {
      const current = getCachedSession(qc, workoutListId);
      syncSessionCaches(qc, workoutListId, current ? mergeSessionProgress(current, updated) : updated);
      if (updated.status === 'completed') {
        void qc.invalidateQueries({ queryKey: workoutSessionQueryKeys.historyRoot });
      }
    },
    onError: (_error, { workoutListId }, context) => {
      const cached = getCachedSession(qc, workoutListId);
      // The session may have been completed meanwhile (workout-session/finish-on-entry-if-complete): keep that.
      if (cached?.status === 'completed') {
        return;
      }
      // Later optimistic taps may have moved past this mutation's baseline — do not rewind them.
      if (cached && context?.previous && hasProgressBeyond(cached, context.previous)) {
        return;
      }
      if (context?.previous) {
        syncSessionCaches(qc, workoutListId, context.previous);
      }
    },
  });
}

type FinishSessionVars = { sessionId: string; workoutListId: string };

export function useStartWorkoutSessionMutation(): UseMutationResult<WorkoutSession, Error, string> {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (workoutListId: string) => startWorkoutSession(workoutListId),
    onSuccess: (updated, workoutListId) => {
      syncSessionCaches(qc, workoutListId, updated);
    },
  });
}

export function useFinishWorkoutSessionMutation(): UseMutationResult<WorkoutSession, Error, FinishSessionVars> {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ sessionId }: FinishSessionVars) => finishWorkoutSession(sessionId),
    onSuccess: (updated, { workoutListId }) => {
      syncSessionCaches(qc, workoutListId, updated);
      void qc.invalidateQueries({ queryKey: workoutSessionQueryKeys.historyRoot });
    },
  });
}

type ResyncSessionVars = { sessionId: string; workoutListId: string };

export function useDiscardWorkoutSessionMutation(): UseMutationResult<void, Error, FinishSessionVars> {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ sessionId }: FinishSessionVars) => discardWorkoutSession(sessionId),
    onSuccess: (_data, { workoutListId }) => {
      qc.removeQueries({ queryKey: workoutSessionQueryKeys.forList(workoutListId) });
      qc.setQueryData(workoutSessionQueryKeys.active(workoutListId), null);
    },
  });
}

export function useResyncWorkoutSessionMutation(): UseMutationResult<WorkoutSession, Error, ResyncSessionVars> {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ sessionId }: ResyncSessionVars) => resyncWorkoutSession(sessionId),
    onSuccess: (updated, { workoutListId }) => {
      syncSessionCaches(qc, workoutListId, updated);
    },
  });
}
