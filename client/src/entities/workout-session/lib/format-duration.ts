import type { Translate } from '@shared/lib';

import type { WorkoutSession } from '../model/workout-session';

/** How long a finished workout took; nothing when its times say nothing. */
export const formatDuration = (session: WorkoutSession, t: Translate): string | null => {
  if (!session.finishedAt) {
    return null;
  }
  const ms = new Date(session.finishedAt).getTime() - new Date(session.startedAt).getTime();
  if (!Number.isFinite(ms) || ms <= 0) {
    return null;
  }
  const totalMinutes = Math.round(ms / 60000);
  if (totalMinutes < 60) {
    return t('workoutSession.duration.minutes', { minutes: totalMinutes });
  }
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes === 0
    ? t('workoutSession.duration.hours', { hours })
    : t('workoutSession.duration.hoursMinutes', { hours, minutes });
};
