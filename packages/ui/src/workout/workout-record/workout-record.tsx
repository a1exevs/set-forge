import { ChevronDown } from 'lucide-react';
import { FC, ReactNode } from 'react';

import classes from './workout-record.module.css';
import { formatNumber } from '../../lib/format';
import type { Language } from '../../lib/languages';
import type { Translate } from '../../lib/translate';
import { isExerciseComplete } from '../exercise-progress';
import { muscleGroupLabel } from '../muscle-group';
import type { WorkoutSessionExercise } from '../workout-session-exercise';

type Props = {
  t: Translate;
  language: Language;
  title: string;
  /** The day of the workout, already in the chosen language. */
  dateText: string;
  /** Exercises done and the time taken, already in the chosen language. */
  summaryText: string;
  exercises: WorkoutSessionExercise[];
  /** A picture of what the workout has left, on a dark tile before the title. */
  emblem?: ReactNode;
  /** The words of the picture, under the title. */
  emblemText?: string;
  isOpen: boolean;
  onToggle: () => void;
};

/** A finished workout: a row that opens into what was done. */
const WorkoutRecord: FC<Props> = ({
  t,
  language,
  title,
  dateText,
  summaryText,
  exercises,
  emblem,
  emblemText,
  isOpen,
  onToggle,
}) => (
  <div className={classes.record}>
    <button type="button" className={classes.header} aria-expanded={isOpen} onClick={onToggle}>
      {emblem && <span className={classes.emblem}>{emblem}</span>}
      <div className={classes.info}>
        <h2 className={classes.title}>{title}</h2>
        <div className={classes.meta}>
          <span>{dateText}</span>
          <span>{summaryText}</span>
        </div>
        {emblemText && <div className={classes.emblemText}>{emblemText}</div>}
      </div>
      <ChevronDown
        className={isOpen ? `${classes.chevron} ${classes.chevronOpen}` : classes.chevron}
        size={20}
        strokeWidth={1.75}
        aria-hidden
      />
    </button>

    {isOpen && (
      <div className={classes.details}>
        {exercises.map((exercise: WorkoutSessionExercise) => (
          <div key={exercise.id} className={classes.exerciseRow}>
            <div className={classes.exerciseMain}>
              <div className={classes.exerciseName}>
                {exercise.name}
                <span className={classes.muscleBadge}>{muscleGroupLabel(exercise.muscleGroup, t)}</span>
              </div>
              <div className={classes.exerciseSub}>
                {t('history.exerciseLine', {
                  weight: formatNumber(exercise.weight, language),
                  count: exercise.reps,
                })}
              </div>
            </div>
            <span
              className={
                isExerciseComplete(exercise)
                  ? `${classes.exerciseSets} ${classes.exerciseSetsDone}`
                  : classes.exerciseSets
              }
            >
              {exercise.completedSets}/{exercise.sets}
            </span>
          </div>
        ))}
      </div>
    )}
  </div>
);

export default WorkoutRecord;
