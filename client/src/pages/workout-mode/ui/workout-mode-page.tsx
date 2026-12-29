import { Link } from '@tanstack/react-router';
import { CircleCheck } from 'lucide-react';
import { FC, PointerEvent, Ref } from 'react';

import { type WorkoutExercise, WorkoutExerciseCard } from '@entities/workout-exercise';
import type { WorkoutList } from '@entities/workout-list';
import type { WorkoutSession } from '@entities/workout-session';
import { type WorkoutSessionExercise, WorkoutSessionExerciseCard } from '@entities/workout-session-exercise';
import { HISTORY_PATH, HOME_PATH } from '@shared/config';
import { type Language, type LoadingPhase, type Progress, type Translate } from '@shared/lib';
import { Button, ButtonLink, HeatBar, NotFoundMessage } from '@shared/ui';

import WorkoutModePageSkeleton from './workout-mode-page-skeleton';
import classes from './workout-mode-page.module.css';
import type { WorkoutPhase } from '../model/workout-phase';

type Props = {
  t: Translate;
  language: Language;
  loadingPhase: LoadingPhase;
  phase: WorkoutPhase;
  workoutList: WorkoutList | null;
  session: WorkoutSession | null;
  isFinished: boolean;
  totalExercises: number;
  completedExercises: number;
  overallProgress: number;
  startProgress: Progress;
  /** Takes the focus when a workout starts or is dropped. */
  titleRef: Ref<HTMLHeadingElement>;
  /** The end of the workout, brought into view when it comes. */
  finishedRef: Ref<HTMLDivElement>;
  /** The exercise of the last logged set with its count, said to those who do not see the card. */
  loggedText: string;
  /** The exercise the next set most likely goes to. */
  inTurnId: string | null;
  onLogSet: (exerciseId: string) => void;
  /** Where a set is struck: the sparks fly from there. */
  onPointerDown: (event: PointerEvent) => void;
  onKeyDown: () => void;
  onStart: () => void;
  onFinish: () => void;
};

const WorkoutModePage: FC<Props> = ({
  t,
  language,
  loadingPhase,
  phase,
  workoutList,
  session,
  isFinished,
  totalExercises,
  completedExercises,
  overallProgress,
  startProgress,
  titleRef,
  finishedRef,
  loggedText,
  inTurnId,
  onLogSet,
  onPointerDown,
  onKeyDown,
  onStart,
  onFinish,
}) => {
  if (loadingPhase === 'skeleton') {
    return <WorkoutModePageSkeleton t={t} />;
  }
  // Before the skeleton is due: a list that comes sooner shows with no skeleton
  if (loadingPhase === 'blank') {
    return null;
  }

  if (!workoutList) {
    // TODO: Distinguish query errors from a missing list — not only "Workout list not found" (see data layer)
    return (
      <div className={classes.container}>
        <NotFoundMessage title={t('workoutList.notFound')} backToLabel={t('common.backToHome')} />
      </div>
    );
  }

  const listName = phase === 'training' && session ? session.workoutListName : workoutList.name;

  return (
    <div className={classes.container}>
      <header className={classes.header}>
        <div className={classes.headerTop}>
          <Link to={HOME_PATH} className={classes.backButton}>
            ← {t('common.back')}
          </Link>
        </div>
        <h1 ref={titleRef} tabIndex={-1}>
          {listName}
        </h1>
      </header>
      <div className={classes.progressBar}>
        <div className={classes.overallProgress}>
          <div className={classes.progressInfo}>
            <span>{t('workoutMode.progress', { completed: completedExercises, count: totalExercises })}</span>
            <span>{Math.round(overallProgress)}%</span>
          </div>
          <HeatBar size="sm" progress={overallProgress} isOver={isFinished} />
        </div>
      </div>

      <main className={classes.main}>
        {phase === 'preview' ? (
          <div className={classes.previewStart}>
            <p className={classes.previewHint}>{t('workoutMode.previewHint')}</p>
            <div className={classes.actionBar}>
              <div className={classes.action}>
                <Button size="lg" fullWidth progress={startProgress} onClick={onStart}>
                  {t('workoutMode.start')}
                </Button>
              </div>
            </div>
            <div className={`${classes.exerciseList} ${classes.previewExerciseList}`}>
              {workoutList.exercises.map((exercise: WorkoutExercise) => (
                <WorkoutExerciseCard key={exercise.id} t={t} language={language} exercise={exercise} />
              ))}
            </div>
          </div>
        ) : (
          session && (
            <>
              <div className={classes.exerciseList} onPointerDownCapture={onPointerDown} onKeyDownCapture={onKeyDown}>
                {session.exercises.map((exercise: WorkoutSessionExercise) => (
                  <WorkoutSessionExerciseCard
                    key={exercise.id}
                    t={t}
                    language={language}
                    exercise={exercise}
                    isFinished={isFinished}
                    isInTurn={exercise.id === inTurnId}
                    onLogSet={onLogSet}
                  />
                ))}
              </div>

              <p className={classes.logged} role="status">
                {loggedText}
              </p>

              <div ref={finishedRef} className={classes.actionBar}>
                <div className={classes.action}>
                  {!isFinished && (
                    <Button size="lg" fullWidth onClick={onFinish}>
                      {t('workoutMode.finish')}
                    </Button>
                  )}
                  <p className={classes.finished} role="status">
                    {isFinished && (
                      <>
                        <CircleCheck size={20} aria-hidden />
                        {t('workoutMode.completed')}
                      </>
                    )}
                  </p>
                  {isFinished && (
                    <ButtonLink as={Link} to={HISTORY_PATH} size="lg" fullWidth>
                      {t('workoutMode.toHistory')}
                    </ButtonLink>
                  )}
                </div>
              </div>
            </>
          )
        )}
      </main>
    </div>
  );
};

export default WorkoutModePage;
