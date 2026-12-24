import { Button, ButtonLink, type WorkoutSessionExercise, WorkoutSessionExerciseCard } from '@set-forge/ui';
import type { Language, Translate } from '@set-forge/ui/lib';
import type { FC, PointerEvent, Ref } from 'react';

import SetsRing from './sets-ring';
import classes from './training-demo.module.css';
import type { DemoTexts } from '../../texts/texts';
import type { SetsProgress } from '../demo-state';

type Props = {
  t: Translate;
  language: Language;
  texts: DemoTexts;
  workout: WorkoutSessionExercise[];
  liftedText: string;
  progress: SetsProgress;
  progressText: string;
  justCompleted: string | null;
  isFinished: boolean;
  onTap: (id: string) => void;
  onPointerDown: (event: PointerEvent) => void;
  onKeyDown: () => void;
  onRestart: () => void;
  /** Takes the focus when a new workout starts and the pressed button is gone. */
  cardsRef: Ref<HTMLDivElement>;
};

const TrainingDemo: FC<Props> = ({
  t,
  language,
  texts,
  workout,
  liftedText,
  progress,
  progressText,
  justCompleted,
  isFinished,
  onTap,
  onPointerDown,
  onKeyDown,
  onRestart,
  cardsRef,
}) => (
  <div className={classes.training}>
    <div className={classes.head}>
      <p className={classes.total} role="status">
        <span key={liftedText} className={classes.number}>
          {liftedText}
        </span>{' '}
        {texts.lifted}
      </p>
      <SetsRing progress={progress} label={progressText} />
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
          justCompleted={justCompleted === exercise.id}
          isFinished={isFinished}
          onTap={onTap}
        />
      ))}
    </div>
    <div className={classes.finished}>
      <p className={classes.done} role="status">
        {isFinished && texts.finished}
      </p>
      {isFinished && (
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
