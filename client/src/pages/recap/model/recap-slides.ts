import type { YearRecap } from '@entities/workout-session';

import { recapHasMuscles, recapHasProgress } from '../lib/recap-chart-slides';
import { recapHasFavourite, recapHasTime, recapHasTonnage } from '../lib/recap-number-slides';

export type RecapSlide = {
  kind:
    | 'cover'
    | 'starter'
    | 'workouts'
    | 'tonnage'
    | 'time'
    | 'favourite'
    | 'muscles'
    | 'progress'
    | 'chronotype'
    | 'streak'
    | 'rank'
    | 'summary';
};

/** The slides of a recap in the order of AC-1 of #173; a slide without data is left out (AC-9). */
export function buildRecapSlides(recap: YearRecap): RecapSlide[] {
  if (recap.version === 'none') {
    return [];
  }
  if (recap.version === 'starter') {
    return [{ kind: 'cover' }, { kind: 'starter' }];
  }
  const { details } = recap;
  if (!details) {
    return [{ kind: 'cover' }, { kind: 'summary' }];
  }
  const slides: RecapSlide[] = [{ kind: 'cover' }, { kind: 'workouts' }];
  if (recapHasTonnage(details)) {
    slides.push({ kind: 'tonnage' });
  }
  if (recapHasTime(details)) {
    slides.push({ kind: 'time' });
  }
  if (recapHasFavourite(details)) {
    slides.push({ kind: 'favourite' });
  }
  if (recapHasMuscles(details)) {
    slides.push({ kind: 'muscles' });
  }
  if (recapHasProgress(details)) {
    slides.push({ kind: 'progress' });
  }
  slides.push({ kind: 'chronotype' }, { kind: 'streak' });
  slides.push({ kind: 'rank' }, { kind: 'summary' });
  return slides;
}
