import { t, tRu } from 'tests/common/translate';

import type { YearRecap } from '@entities/workout-session';

import { buildRecapNumberSlides } from '../recap-number-slides';

type Details = NonNullable<YearRecap['details']>;

const DETAILS: Details = {
  weeks: { active: 3, total: 53, activeWeekIndexes: [0, 1, 52] },
  tonnage: { kilograms: 412_300, zeroWeightReps: 2_140 },
  minutes: 7_860,
  favourite: {
    name: 'Bench Press',
    workouts: 96,
    sets: 1_240,
    runnersUp: [{ name: 'Barbell Squat', workouts: 81 }],
  },
  muscles: null,
  progress: null,
  chronotype: {
    persona: 'evening',
    peakHour: 19,
    favouriteWeekday: 3,
    earliest: { date: '2026-03-14', hour: 5, minute: 42 },
    startsByHour: [],
  },
  streak: { weeks: 2, from: '2026-01-05', to: '2026-01-18' },
  rank: { current: 'master-armourer', next: 'forge-legend', workoutsToNext: 52 },
};

const RECAP: YearRecap = { year: 2026, version: 'full', workouts: 148, details: DETAILS };

const withDetails = (changes: Partial<Details>): Details => ({ ...DETAILS, ...changes });

describe('buildRecapNumberSlides', () => {
  it('lights a cell for every week with a workout out of the weeks covered', () => {
    const { workouts } = buildRecapNumberSlides(RECAP, DETAILS, t, 'en');

    expect(workouts.weekCells).toHaveLength(53);
    expect(workouts.weekCells.filter(Boolean)).toHaveLength(3);
    expect(workouts.weekCells[52]).toBe(true);
    expect(workouts.weeks).toBe('The fire burned 3 weeks out of 53');
    expect(workouts.workouts.format(147.6)).toBe('148');
    expect(workouts.months).toEqual(['Jan', 'Apr', 'Jul', 'Oct', 'Dec']);
  });

  it('weighs the tonnage in blue whales in English and in Tsar Bells in Russian', () => {
    const english = buildRecapNumberSlides(RECAP, DETAILS, t, 'en').tonnage;
    const russian = buildRecapNumberSlides(RECAP, DETAILS, tRu, 'ru').tonnage;

    expect(english?.comparison.text).toBe("That's 2.7 blue whales. Each weighs about 150 tonnes, and you lifted them");
    expect(english?.comparison.icons).toHaveLength(3);
    expect(russian?.comparison.text).toBe(
      'Столько весят 2 Царь-колокола (один — около 202 тонн), и всё это на твоём счету',
    );
    expect(english?.tonnes.unit).toBe('tonnes');
    expect(english?.tonnes.format(412.3)).toBe('412');
  });

  it('shows a share of the unit below one and the bodyweight reps beside the tonnes', () => {
    const { tonnage } = buildRecapNumberSlides(
      RECAP,
      withDetails({ tonnage: { kilograms: 30_000, zeroWeightReps: 1 } }),
      t,
      'en',
    );

    expect(tonnage?.comparison.text).toBe("That's 20% of a blue whale, which weighs about 150 tonnes");
    expect(tonnage?.bodyweight).toBe('Plus 1 rep with your own weight');
  });

  it('never rounds a share below one unit up to a whole one', () => {
    const almost = withDetails({ tonnage: { kilograms: 149_900, zeroWeightReps: 0 } });
    expect(buildRecapNumberSlides(RECAP, almost, t, 'en').tonnage?.comparison.text).toBe(
      "That's 99% of a blue whale, which weighs about 150 tonnes",
    );
  });

  it('leaves the tonnage out without a weighted exercise and the bodyweight line out without such reps', () => {
    expect(buildRecapNumberSlides(RECAP, withDetails({ tonnage: null }), t, 'en').tonnage).toBeNull();
    const weightedOnly = withDetails({ tonnage: { kilograms: 9_000, zeroWeightReps: 0 } });
    expect(buildRecapNumberSlides(RECAP, weightedOnly, t, 'en').tonnage?.bodyweight).toBeNull();
  });

  it('measures the time in films of the interface language', () => {
    const english = buildRecapNumberSlides(RECAP, DETAILS, t, 'en').time;
    const russian = buildRecapNumberSlides(RECAP, DETAILS, tRu, 'ru').time;

    expect(english?.hours.format(131)).toBe('131');
    expect(english?.comparison.text).toBe('Enough to watch Home Alone 76 times. But you chose iron');
    expect(english?.comparison.icons).toHaveLength(60);
    expect(english?.comparison.overflow).toBe('+16');
    expect(russian?.comparison.text).toBe(
      'Хватило бы, чтобы 43 раза посмотреть «Иронию судьбы». Но выбор пал на железо',
    );
    expect(buildRecapNumberSlides(RECAP, withDetails({ minutes: 0 }), t, 'en').time).toBeNull();
  });

  it('skips the tonnage and the time while their rounded figure is 0', () => {
    const slides = (kilograms: number, minutes: number): ReturnType<typeof buildRecapNumberSlides> =>
      buildRecapNumberSlides(RECAP, withDetails({ tonnage: { kilograms, zeroWeightReps: 0 }, minutes }), t, 'en');

    expect(slides(49, 2).tonnage).toBeNull();
    expect(slides(49, 2).time).toBeNull();
    expect(slides(50, 3).tonnage?.tonnes.format(50 / 1000)).toBe('0.1');
    expect(slides(50, 3).time?.hours.format(3 / 60)).toBe('0.1');
  });

  it('names the favourite with its stats and the runners-up', () => {
    expect(buildRecapNumberSlides(RECAP, DETAILS, t, 'en').favourite).toEqual({
      name: 'Bench Press',
      stats: [
        { key: 'workouts', value: '96', label: 'workouts with it' },
        { key: 'sets', value: '1,240', label: 'sets this year' },
      ],
      runnersUp: [{ name: 'Barbell Squat', workouts: '81 workouts' }],
    });
  });

  it('marks the passed, the current and the next ranks with the workouts left', () => {
    const { rank } = buildRecapNumberSlides(RECAP, DETAILS, t, 'en');

    expect(rank.current).toBe('Master armourer');
    expect(rank.ladder.map(step => step.state)).toEqual(['passed', 'passed', 'current', 'ahead']);
    expect(rank.ladder.map(step => step.from)).toEqual(['from 10', 'from 50', 'from 120', 'from 200']);
    expect(rank.next).toBe('52 workouts left to Forge legend');
  });

  it('has no rank below the first threshold, only the workouts left to it', () => {
    const below = withDetails({ rank: { current: null, next: 'apprentice', workoutsToNext: 7 } });
    const { rank } = buildRecapNumberSlides(RECAP, below, tRu, 'ru');

    expect(rank.current).toBeNull();
    expect(rank.ladder.every(step => step.state === 'ahead')).toBe(true);
    expect(rank.next).toBe('До звания «Подмастерье» осталось 7 тренировок');
  });

  it('shows the top instead of a next rank to the forge legend', () => {
    const legend = withDetails({ rank: { current: 'forge-legend', next: null, workoutsToNext: null } });
    const { rank } = buildRecapNumberSlides(RECAP, legend, t, 'en');

    expect(rank.ladder.at(-1)?.state).toBe('current');
    expect(rank.next).toBe('You are at the top of the forge');
  });
});
