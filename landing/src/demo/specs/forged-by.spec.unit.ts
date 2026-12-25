import { forgedBy } from '../forging/forged-by';

describe('forgedBy', () => {
  it('gives one end of a workout one finished item, and different ends all of them', () => {
    const ends = Array.from({ length: 1600 }, (_, index) => 1_766_650_000_000 + index);
    const forged = ends.map(forgedBy);

    expect(forgedBy(ends[5] ?? 0)).toEqual(forged[5]);
    expect(new Set(forged.map(({ item, metal, stamp }) => `${item} ${metal} ${stamp}`)).size).toBe(1600);
    expect(forged.every(({ stage }) => stage === 'finished')).toBe(true);
  });
});
