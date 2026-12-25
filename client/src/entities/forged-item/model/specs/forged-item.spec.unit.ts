import { getForgedItem } from '../forged-item';

const WHOLE = [{ sets: 3, completedSets: 3 }];
const CUT_SHORT = [
  { sets: 3, completedSets: 3 },
  { sets: 3, completedSets: 0 },
];

const forge = (historyNumber: number, userId = 7, exercises = WHOLE): NonNullable<ReturnType<typeof getForgedItem>> => {
  const forged = getForgedItem({ userId, historyNumber, exercises });
  if (!forged) {
    throw new Error('Nothing forged');
  }
  return forged;
};
const numbers = (from: number, count: number): number[] => Array.from({ length: count }, (_, index) => from + index);

describe('getForgedItem', () => {
  // @invariant workout-session/forged-items-without-repeats
  it.each([1, 7, 4021])('user %i: every round has 20 different items, 160 workouts 160 different pairs', userId => {
    for (const cycle of [0, 160]) {
      const collection = numbers(cycle + 1, 160).map(number => forge(number, userId));
      for (let round = 0; round < 8; round++) {
        const items = collection.slice(round * 20, round * 20 + 20).map(({ item }) => item);
        expect(new Set(items).size).toBe(20);
      }
      expect(new Set(collection.map(({ item, metal }) => `${item} ${metal}`)).size).toBe(160);
    }
  });

  it('gives a round every metal two or three times', () => {
    for (let round = 0; round < 8; round++) {
      const counts = new Map<string, number>();
      numbers(round * 20 + 1, 20).forEach(number => {
        const { metal } = forge(number);
        counts.set(metal, (counts.get(metal) ?? 0) + 1);
      });
      expect([...counts.values()].sort()).toEqual([2, 2, 2, 2, 3, 3, 3, 3]);
    }
  });

  it('gives users orders of their own', () => {
    expect(numbers(1, 20).map(number => forge(number, 1).item)).not.toEqual(
      numbers(1, 20).map(number => forge(number, 2).item),
    );
  });

  // A failure here means that what users have already forged would change
  // @invariant workout-session/forged-item-of-its-own
  it('keeps what a workout has forged', () => {
    expect([1, 2, 20, 21, 160, 161].map(number => forge(number))).toMatchInlineSnapshot(`
      [
        {
          "item": "goblet",
          "metal": "damask",
          "stamp": "forever",
        },
        {
          "item": "anchor",
          "metal": "damask",
          "stamp": "brand",
        },
        {
          "item": "helmet",
          "metal": "iron",
          "stamp": "hardened",
        },
        {
          "item": "goblet",
          "metal": "bronze",
          "stamp": "brand",
        },
        {
          "item": "trident",
          "metal": "bronze",
          "stamp": "hardened",
        },
        {
          "item": "hammer",
          "metal": "blued",
          "stamp": "handmade",
        },
      ]
    `);
  });

  it('stamps "100%" only on a whole workout and "Steel" only on steel', () => {
    const all = numbers(1, 640);
    const whole = all.map(number => forge(number));
    const cutShort = all.map(number => forge(number, 7, CUT_SHORT));

    expect(whole.some(({ stamp }) => stamp === 'full')).toBe(true);
    expect(cutShort.some(({ stamp }) => stamp === 'full')).toBe(false);
    expect(new Set(whole.filter(({ stamp }) => stamp === 'steel').map(({ metal }) => metal))).toEqual(
      new Set(['steel', 'blued', 'damask']),
    );
  });

  it('forges nothing without a logged set or a place in the history', () => {
    expect(getForgedItem({ userId: 7, historyNumber: 3, exercises: [{ sets: 3, completedSets: 0 }] })).toBeNull();
    expect(getForgedItem({ userId: 7, historyNumber: null, exercises: WHOLE })).toBeNull();
  });
});
