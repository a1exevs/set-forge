import type { YearRecap } from '@entities/workout-session';

export type RecapSlide = { kind: 'cover' } | { kind: 'starter' } | { kind: 'summary' };

/** The slides of a recap in the order they are shown; a version with nothing to sum up has none. */
export function buildRecapSlides(recap: YearRecap): RecapSlide[] {
  if (recap.version === 'none') {
    return [];
  }
  if (recap.version === 'starter') {
    return [{ kind: 'cover' }, { kind: 'starter' }];
  }
  return [{ kind: 'cover' }, { kind: 'summary' }];
}
