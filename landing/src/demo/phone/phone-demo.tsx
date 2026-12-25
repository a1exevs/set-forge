import { ButtonLink, type WorkoutSessionExercise, WorkoutSessionExerciseCard } from '@set-forge/ui';
import { cssVars, type Language, type Translate } from '@set-forge/ui/lib';
import type { FC, PointerEvent } from 'react';

import classes from './phone-demo.module.css';
import type { DemoTexts } from '../../texts/texts';
import { LazyForgingDemo } from '../forging/lazy-forging';

type Props = {
  t: Translate;
  language: Language;
  texts: DemoTexts;
  workout: WorkoutSessionExercise[];
  liftedText: string;
  /** The share of the logged sets, 0 to 1: the phone heats up with the workout and cools when it is over. */
  heat: number;
  finishedAt: number | null;
  /** The last set was logged in the phone. */
  isForgedHere: boolean;
  /** The exercise the next set most likely goes to. */
  inTurnId: string | null;
  onLogSet: (id: string) => void;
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
  finishedAt,
  isForgedHere,
  inTurnId,
  onLogSet,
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
      <div className={classes.work}>
        <div className={`${classes.cards} ${finishedAt === null ? '' : classes.replaced}`}>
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
        {finishedAt !== null && (
          <div className={classes.forging}>
            <LazyForgingDemo finishedAt={finishedAt} isForgedHere={isForgedHere} />
          </div>
        )}
      </div>
      <div className={finishedAt === null ? classes.notYet : undefined}>
        <ButtonLink href="#record" fullWidth>
          {texts.toRecord}
        </ButtonLink>
      </div>
    </div>
  </div>
);

export default PhoneDemo;
