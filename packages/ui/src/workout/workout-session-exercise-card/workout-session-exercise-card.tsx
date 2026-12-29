import { Check } from 'lucide-react';
import { FC, KeyboardEvent, MouseEvent, PointerEvent } from 'react';

import classes from './workout-session-exercise-card.module.css';
import HeatBar from '../../controls/heat-bar/heat-bar';
import { formatNumber } from '../../lib/format';
import type { Language } from '../../lib/languages';
import type { Translate } from '../../lib/translate';
import type { WorkoutSessionExercise } from '../workout-session-exercise';

type Props = {
  t: Translate;
  language: Language;
  exercise: WorkoutSessionExercise;
  /** The muscle group in the chosen language. */
  muscleGroupText: string;
  isFinished: boolean;
  isInTurn: boolean;
  isCompleted: boolean;
  progress: number;
  /** Ties the weight, the reps and the hint to the name of the button. */
  detailsId: string;
  onPointerDown: (event: PointerEvent) => void;
  onClick: (event: MouseEvent) => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
};

const WorkoutSessionExerciseCard: FC<Props> = ({
  t,
  language,
  exercise,
  muscleGroupText,
  isFinished,
  isInTurn,
  isCompleted,
  progress,
  detailsId,
  onPointerDown,
  onClick,
  onKeyDown,
}) => {
  const isClosed = isCompleted || isFinished;
  const isCurrent = isInTurn && !isClosed;
  const look = [
    classes.exerciseCard,
    isClosed && classes.closed,
    isCompleted && classes.done,
    isCurrent && classes.current,
  ]
    .filter(Boolean)
    .join(' ');
  const hint = t('workoutSession.card.hint');
  const status = isCompleted
    ? t('workoutSession.card.completed')
    : isFinished
      ? t('workoutSession.card.notFinished')
      : hint;
  const statusLook = isCompleted ? classes.statusCompleted : isClosed || isInTurn ? '' : classes.statusUnseen;

  return (
    <div
      className={look}
      role="button"
      tabIndex={0}
      aria-label={t('workoutSession.card.label', {
        name: exercise.name,
        completed: exercise.completedSets,
        count: exercise.sets,
      })}
      aria-describedby={`${detailsId} ${detailsId}-status`}
      aria-disabled={isClosed || undefined}
      aria-current={isCurrent || undefined}
      onPointerDown={onPointerDown}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <div className={classes.exerciseHeader}>
        <div className={classes.exerciseInfo}>
          <span className={classes.exerciseName}>{exercise.name}</span>
          <span className={classes.muscleBadge}>{muscleGroupText}</span>
        </div>
        <div className={classes.marks} aria-hidden="true">
          <span className={classes.currentMark}>{t('workoutSession.card.current')}</span>
          <span className={`${classes.checkmark} ${isCompleted ? classes.shown : ''}`}>
            <Check size={24} strokeWidth={3} />
          </span>
        </div>
      </div>

      <div id={detailsId} className={classes.exerciseDetails}>
        <div className={classes.detail}>
          <span className={classes.detailLabel}>{t('exercise.weight')}</span>
          <span className={classes.detailValue}>
            {t('exercise.weightValue', { weight: formatNumber(exercise.weight, language) })}
          </span>
        </div>
        <div className={classes.detail}>
          <span className={classes.detailLabel}>{t('exercise.reps')}</span>
          <span className={classes.detailValue}>{exercise.reps}</span>
        </div>
        <div className={classes.detail}>
          <span className={classes.detailLabel}>{t('exercise.sets')}</span>
          <span className={classes.detailValue}>
            {exercise.completedSets} / {exercise.sets}
          </span>
        </div>
      </div>

      <HeatBar progress={progress} isOver={isFinished} />

      {/* The same room in every state: the cards below would jump if it changed */}
      <p className={classes.status} data-hint={hint}>
        {/* The description names the text itself: inside a named parent an unseen text is not read */}
        <span id={`${detailsId}-status`} className={statusLook}>
          {status}
        </span>
      </p>
    </div>
  );
};

export default WorkoutSessionExerciseCard;
