import { shownSections } from '../sections';

describe('shownSections', () => {
  it('keeps the section of a planned feature out until its flag is on', () => {
    const places = [{ id: 'program' as const }, { id: 'record' as const, feature: 'progressHistory' as const }];
    const off = { exerciseTypes: false, effortRating: false, progressHistory: false };

    expect(shownSections(places, off)).toEqual(['program']);
    expect(shownSections(places, { ...off, progressHistory: true })).toEqual(['program', 'record']);
  });
});
