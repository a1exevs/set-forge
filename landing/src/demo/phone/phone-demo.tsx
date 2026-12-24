import { ButtonLink, type WorkoutSessionExercise, WorkoutSessionExerciseCard } from '@set-forge/ui';
import { cssVars, type Language, type Translate } from '@set-forge/ui/lib';
import type { FC, PointerEvent } from 'react';

import classes from './phone-demo.module.css';
import type { DemoTexts } from '../../texts/texts';

type Props = {
  t: Translate;
  language: Language;
  texts: DemoTexts;
  workout: WorkoutSessionExercise[];
  liftedText: string;
  /** The share of the logged sets, 0 to 1: the phone heats up with the workout. */
  heat: number;
  justCompleted: string | null;
  isFinished: boolean;
  onTap: (id: string) => void;
  onPointerDown: (event: PointerEvent) => void;
  onKeyDown: () => void;
};

const PhoneDemo: FC<Props> = ({
  t,
  language,
  texts,
  workout,
  liftedText,
  heat,
  justCompleted,
  isFinished,
  onTap,
  onPointerDown,
  onKeyDown,
}) => (
  <div
    className={classes.phone}
    role="group"
    aria-label={texts.phone}
    style={cssVars({ '--phone-demo-heat': heat })}
    onPointerDownCapture={onPointerDown}
    onKeyDownCapture={onKeyDown}
  >
    <div className={classes.screen}>
      <div className={classes.head}>
        <p className={classes.name}>{texts.programName}</p>
        <p className={classes.lifted}>{liftedText}</p>
      </div>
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
      {isFinished && <ButtonLink href="#record">{texts.toRecord}</ButtonLink>}
    </div>
  </div>
);

export default PhoneDemo;
