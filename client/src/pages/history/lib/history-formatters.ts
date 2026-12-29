import { countCompletedExercises, formatDuration, type WorkoutSession } from '@entities/workout-session';
import { formatDate, type Language, type Translate } from '@shared/lib';

const WITH_YEAR: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };

export const formatSessionDate = (iso: string | null, language: Language): string => {
  if (!iso) {
    return '';
  }
  return formatDate(iso, language, WITH_YEAR);
};

export const formatSummary = (session: WorkoutSession, t: Translate): string => {
  const exercisesLabel = t('history.summary', {
    completed: countCompletedExercises(session),
    count: session.exercises.length,
  });
  const duration = formatDuration(session, t);
  return duration ? `${exercisesLabel} · ${duration}` : exercisesLabel;
};
