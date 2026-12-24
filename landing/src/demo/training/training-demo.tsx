import { Button, ButtonLink, type WorkoutSessionExercise, WorkoutSessionExerciseCard } from '@set-forge/ui';
import type { Language, Translate } from '@set-forge/ui/lib';
import type { FC, PointerEvent } from 'react';

import classes from './training-demo.module.css';
import type { DemoTexts } from '../../texts/texts';

type Props = {
  t: Translate;
  language: Language;
  texts: DemoTexts;
  workout: WorkoutSessionExercise[];
  liftedText: string;
  justCompleted: string | null;
  isFinished: boolean;
  onTap: (id: string) => void;
  onPointerDown: (event: PointerEvent) => void;
  onKeyDown: () => void;
  onRestart: () => void;
};

const TrainingDemo: FC<Props> = ({
  t,
  language,
  texts,
  workout,
  liftedText,
  justCompleted,
  isFinished,
  onTap,
  onPointerDown,
  onKeyDown,
  onRestart,
}) => (
  <div className={classes.training}>
    <p className={classes.total} role="status">
      <span key={liftedText} className={classes.number}>
        {liftedText}
      </span>{' '}
      {texts.lifted}
    </p>
    <div className={classes.cards} onPointerDownCapture={onPointerDown} onKeyDownCapture={onKeyDown}>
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
    {isFinished && (
      <div className={classes.finished}>
        <p className={classes.done}>{texts.finished}</p>
        <ButtonLink href="#record">{texts.toRecord}</ButtonLink>
        <Button variant="secondary" onClick={onRestart}>
          {texts.again}
        </Button>
      </div>
    )}
  </div>
);

export default TrainingDemo;
