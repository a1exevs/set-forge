import type { YearRecap } from '@entities/workout-session';

import { buildRecapSlides } from '../recap-slides';

const recapOf = (version: YearRecap['version'], workouts: number): YearRecap => ({
  year: 2026,
  version,
  workouts,
  details: null,
});

describe('buildRecapSlides', () => {
  it('has no slides when there is nothing to sum up', () => {
    expect(buildRecapSlides(recapOf('none', 0))).toEqual([]);
  });

  it('gives the starter version the cover and the starter slide', () => {
    expect(buildRecapSlides(recapOf('starter', 2))).toEqual([{ kind: 'cover' }, { kind: 'starter' }]);
  });

  it('opens the full version with the cover and closes it with the summary', () => {
    const slides = buildRecapSlides(recapOf('full', 25));
    expect(slides[0]).toEqual({ kind: 'cover' });
    expect(slides.at(-1)).toEqual({ kind: 'summary' });
  });
});
