import { Button, ButtonLink, type WorkoutSessionExercise, WorkoutSessionExerciseCard } from '@set-forge/ui';
import { cssVars, type Language, type Translate } from '@set-forge/ui/lib';
import type { FC, PointerEvent, Ref } from 'react';

import SetsRing from './sets-ring';
import classes from './training-demo.module.css';
import type { DemoTexts } from '../../texts/texts';
import type { SetsProgress } from '../demo-state';
import { LazyForgingDemo } from '../forging/lazy-forging';

type Props = {
  t: Translate;
  language: Language;
  texts: DemoTexts;
  workout: WorkoutSessionExercise[];
  liftedText: string;
  progress: SetsProgress;
  progressText: string;
  finishedAt: number | null;
  /** The last set was logged in this section. */
  isForgedHere: boolean;
  /** The exercise the next set most likely goes to. */
  inTurnId: string | null;
  onLogSet: (id: string) => void;
  onPointerDown: (event: PointerEvent) => void;
  onKeyDown: () => void;
  onRestart: () => void;
  /** Takes the focus when a new workout starts and the pressed button is gone. */
  cardsRef: Ref<HTMLDivElement>;
  /** Comes into sight when the item is forged. */
  forgingRef: Ref<HTMLDivElement>;
};

const TrainingDemo: FC<Props> = ({
  t,
  language,
  texts,
  workout,
  liftedText,
  progress,
  progressText,
  finishedAt,
  isForgedHere,
  inTurnId,
  onLogSet,
  onPointerDown,
  onKeyDown,
  onRestart,
  cardsRef,
  forgingRef,
}) => (
  <div className={classes.training}>
    <div className={classes.head}>
      <p className={classes.total} role="status" style={cssVars({ '--training-total-length': liftedText.length })}>
        <span key={liftedText} className={classes.number}>
          {liftedText}
        </span>{' '}
        {texts.lifted}
        <span className={classes.progress}>. {progressText}</span>
      </p>
      <SetsRing progress={progress} />
    </div>
    <div
      ref={cardsRef}
      className={classes.cards}
      tabIndex={-1}
      role="group"
      aria-label={texts.programName}
      onPointerDownCapture={onPointerDown}
      onKeyDownCapture={onKeyDown}
    >
      {workout.map((exercise: WorkoutSessionExercise) => (
        <WorkoutSessionExerciseCard
          key={exercise.id}
          t={t}
          language={language}
          exercise={exercise}
          isFinished={finishedAt !== null}
          isInTurn={exercise.id === inTurnId}
          onLogSet={onLogSet}
        />
      ))}
    </div>
    <div className={classes.finished}>
      {finishedAt !== null && (
        <div ref={forgingRef} className={classes.forging}>
          <LazyForgingDemo finishedAt={finishedAt} isForgedHere={isForgedHere} />
        </div>
      )}
      <p className={classes.done} role="status">
        {finishedAt !== null && texts.finished}
      </p>
      {finishedAt !== null && (
        <div className={classes.next}>
          <ButtonLink href="#record">{texts.toRecord}</ButtonLink>
          <Button variant="secondary" onClick={onRestart}>
            {texts.again}
          </Button>
        </div>
      )}
    </div>
  </div>
);

export default TrainingDemo;
