import { FC, useEffect, useRef, useState } from 'react';

import { getForgedItem } from '@entities/forged-item';
import type { WorkoutList } from '@entities/workout-list';
import {
  countCompletedExercises,
  getSessionProgress,
  isSessionFullyComplete,
  type WorkoutSession,
} from '@entities/workout-session';
import { getExerciseInTurn, hasRemainingSets } from '@entities/workout-session-exercise';
import { apiErrorText } from '@shared/api';
import {
  toastError,
  useConfirm,
  useLoadingPhase,
  usePrefersReducedMotion,
  useProgress,
  useStrike,
  useT,
} from '@shared/lib';

import ForgingScreen from './forging-screen-logic-layer';
import WorkoutModePage from './workout-mode-page';

type Props = {
  workoutList: WorkoutList | null | undefined;
  session: WorkoutSession | null;
  userId: number | null;
  startSession: (workoutListId: string) => Promise<void>;
  incrementProgress: (sessionId: string, exerciseId: string) => Promise<WorkoutSession>;
  finishSession: (sessionId: string) => Promise<void>;
  discardSession: (sessionId: string) => Promise<void>;
};

const WorkoutModePageLogicLayer: FC<Props> = ({
  workoutList,
  session,
  userId,
  startSession,
  incrementProgress,
  finishSession,
  discardSession,
}) => {
  const confirmDialog = useConfirm();
  const { run, progressOf } = useProgress<'start'>();
  const { t, language } = useT();
  const loadingPhase = useLoadingPhase(workoutList === undefined);
  const reducedMotion = usePrefersReducedMotion();
  const { onPointerDown, onKeyDown, throwSparks } = useStrike('ember');
  const celebratedRef = useRef(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const finishedRef = useRef<HTMLDivElement>(null);
  const [lastLoggedId, setLastLoggedId] = useState<string | null>(null);
  const [hasJustFinished, setHasJustFinished] = useState(false);
  /** First observation of this sessionId — used only for the resync-all-complete-on-entry edge. */
  const entryHandledForSessionRef = useRef<string | null>(null);

  const startProgress = progressOf('start');
  // The started session waits for the hold of Start's progress, so the preview never blinks away under it.
  const phase = session != null && startProgress === 'idle' ? 'training' : 'preview';
  const isFinished = session?.status === 'completed';

  const celebrateOnce = (): void => {
    if (celebratedRef.current) {
      return;
    }
    celebratedRef.current = true;
    setHasJustFinished(true);
  };

  /** The pressed button goes with its phase: reading starts again from the name of the list, in sight. */
  const returnToTitle = (): void => {
    requestAnimationFrame((): void => {
      titleRef.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    });
  };

  const handleStart = async (): Promise<void> => {
    if (!workoutList || session != null) {
      return;
    }

    try {
      await run('start', () => startSession(workoutList.id));
      returnToTitle();
    } catch (error: unknown) {
      toastError(apiErrorText(error, t) ?? t('workoutMode.toasts.startFailed'));
    }
  };

  const handleLogSet = (exerciseId: string): void => {
    if (!session || isFinished) {
      return;
    }

    const exercise = session.exercises.find(ex => ex.id === exerciseId);
    if (!exercise) {
      return;
    }

    if (!hasRemainingSets(exercise)) {
      return;
    }

    throwSparks();
    setLastLoggedId(exerciseId);

    // Server auto-finishes on last set; do not call finishSession here (races with progress).
    void (async (): Promise<void> => {
      try {
        const updated = await incrementProgress(session.id, exerciseId);
        if (updated.status === 'completed') {
          celebrateOnce();
        }
      } catch (error: unknown) {
        toastError(apiErrorText(error, t) ?? t('workoutMode.toasts.progressFailed'));
      }
    })();
  };

  const handleFinish = async (): Promise<void> => {
    if (!session || isFinished) {
      return;
    }

    const result = await confirmDialog({
      title: t('workoutMode.finishDialog.title'),
      description: t('workoutMode.finishDialog.description'),
      confirmationText: t('workoutMode.finishDialog.finish'),
      alternateText: t('workoutMode.finishDialog.discard'),
      isAlternateDestructive: true,
      cancellationText: t('common.cancel'),
      onConfirm: async (): Promise<void> => {
        try {
          await finishSession(session.id);
        } catch (error: unknown) {
          toastError(apiErrorText(error, t) ?? t('workoutMode.toasts.finishFailed'));
          throw error;
        }
      },
      onAlternate: async (): Promise<void> => {
        try {
          await discardSession(session.id);
        } catch (error: unknown) {
          toastError(apiErrorText(error, t) ?? t('workoutMode.toasts.discardFailed'));
          throw error;
        }
      },
    });

    if (result === 'confirm') {
      celebrateOnce();
    }
    if (result === 'alternate') {
      returnToTitle();
    }
  };

  const calculateProgress = (): { totalExercises: number; completedExercises: number; overallProgress: number } => {
    if (phase === 'preview') {
      const totalExercises = workoutList?.exercises.length ?? 0;
      return { totalExercises, completedExercises: 0, overallProgress: 0 };
    }

    if (!session) {
      return { totalExercises: 0, completedExercises: 0, overallProgress: 0 };
    }

    const totalExercises = session.exercises.length;
    const completedExercises = countCompletedExercises(session);
    // By sets, not by finished exercises: the bar answers every strike
    const overallProgress = getSessionProgress(session);

    return { totalExercises, completedExercises, overallProgress };
  };

  const { totalExercises, completedExercises, overallProgress } = calculateProgress();

  const lastLogged = session?.exercises.find(({ id }) => id === lastLoggedId);
  const loggedText = lastLogged
    ? t('workoutSession.card.label', {
        name: lastLogged.name,
        completed: lastLogged.completedSets,
        count: lastLogged.sets,
      })
    : '';

  const forged = hasJustFinished && session && userId !== null ? getForgedItem({ ...session, userId }) : null;

  const sessionId = session?.id ?? null;

  useEffect((): void => {
    celebratedRef.current = false;
    setHasJustFinished(false);
    setLastLoggedId(null);
    entryHandledForSessionRef.current = null;
  }, [sessionId]);

  // What to do next comes after the last card, often under the fold
  useEffect((): void => {
    if (hasJustFinished && isFinished) {
      finishedRef.current?.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }, [hasJustFinished, isFinished, reducedMotion]);

  // Resync edge only: first time we see this session, if it is already fully complete while still
  // active, finish once and forge its item. Normal last-set completion is handled by progress auto-finish.
  useEffect(() => {
    if (!session || phase !== 'training' || entryHandledForSessionRef.current === session.id) {
      return undefined;
    }
    // After the mount has settled: a request of an effect that is run anew loses its answer (StrictMode)
    const timer = setTimeout((): void => {
      entryHandledForSessionRef.current = session.id;
      if (session.status !== 'active' || !isSessionFullyComplete(session)) {
        return;
      }
      void (async (): Promise<void> => {
        try {
          await finishSession(session.id);
          celebrateOnce();
        } catch {
          entryHandledForSessionRef.current = null;
        }
      })();
    });
    return (): void => clearTimeout(timer);
  }, [session, phase, finishSession]);

  return (
    <>
      <WorkoutModePage
        t={t}
        language={language}
        loadingPhase={loadingPhase}
        phase={phase}
        workoutList={workoutList ?? null}
        session={session}
        isFinished={isFinished}
        totalExercises={totalExercises}
        completedExercises={completedExercises}
        overallProgress={overallProgress}
        startProgress={startProgress}
        titleRef={titleRef}
        finishedRef={finishedRef}
        loggedText={loggedText}
        inTurnId={session ? getExerciseInTurn(session.exercises) : null}
        onLogSet={handleLogSet}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        onStart={handleStart}
        onFinish={handleFinish}
      />
      {forged && session && (
        <ForgingScreen forged={forged} session={session} onClose={(): void => setHasJustFinished(false)} />
      )}
    </>
  );
};

export default WorkoutModePageLogicLayer;
