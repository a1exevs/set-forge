import { t, tRu } from 'tests/common/translate';

import type { YearRecap } from '@entities/workout-session';

import { buildRecapChartSlides, RECAP_PROGRESS_CHART } from '../recap-chart-slides';

type Details = NonNullable<YearRecap['details']>;

const STARTS = Array.from({ length: 24 }, (_, hour: number) => (hour === 19 ? 8 : hour === 7 ? 2 : 0));

const DETAILS: Details = {
  weeks: { active: 14, total: 52, activeWeekIndexes: [] },
  tonnage: null,
  minutes: 0,
  favourite: null,
  muscles: {
    groups: [
      { group: 'chest', sets: 50 },
      { group: 'back', sets: 30 },
      { group: 'legs', sets: 20 },
      { group: 'shoulders', sets: 0 },
      { group: 'arms', sets: 0 },
      { group: 'core', sets: 0 },
    ],
    coldest: ['shoulders', 'arms', 'core'],
  },
  progress: {
    name: 'Barbell Squat',
    fromKilograms: 80,
    toKilograms: 105,
    fromMonth: 1,
    toMonth: 12,
    monthlyMaxKilograms: [80, null, 90, null, null, null, null, null, null, null, null, 105],
  },
  chronotype: {
    persona: 'evening',
    peakHour: 19,
    favouriteWeekday: 3,
    earliest: { date: '2026-03-14', hour: 5, minute: 42 },
    startsByHour: STARTS,
  },
  streak: { weeks: 14, from: '2026-09-07', to: '2026-12-13' },
  rank: { current: 'smith', next: 'master-armourer', workoutsToNext: 60 },
};

const RECAP: YearRecap = { year: 2026, version: 'full', workouts: 60, details: DETAILS };

const withDetails = (changes: Partial<Details>): Details => ({ ...DETAILS, ...changes });

describe('buildRecapChartSlides', () => {
  it('heats the groups by their share of the sets and names every coldest one', () => {
    const muscles = buildRecapChartSlides(RECAP, DETAILS, t, 'en').muscles;

    expect(muscles?.hottest).toBe('Chest');
    expect(muscles?.bars.map(bar => [bar.percent, bar.scale])).toEqual([
      ['50%', 1],
      ['30%', 0.6],
      ['20%', 0.4],
      ['0%', 0],
      ['0%', 0],
      ['0%', 0],
    ]);
    expect(muscles?.bars.filter(bar => bar.cold).map(bar => bar.group)).toEqual(['shoulders', 'arms', 'core']);
    expect(muscles?.note).toBe('The coldest zones: shoulders, arms, and core. Warm them up in 2027? ❄');
    expect(buildRecapChartSlides(RECAP, DETAILS, tRu, 'ru').muscles?.note).toBe(
      'Самые холодные зоны — плечи, руки и кор. Разогреем в 2027? ❄',
    );
  });

  it('names the one coldest group alone', () => {
    const muscles = { groups: DETAILS.muscles?.groups ?? [], coldest: ['shoulders' as const] };
    const view = (language: 'en' | 'ru'): string | null | undefined =>
      buildRecapChartSlides(RECAP, withDetails({ muscles }), language === 'en' ? t : tRu, language).muscles?.note;

    expect(view('en')).toBe('The coldest zone: shoulders. Warm it up in 2027? ❄');
    expect(view('ru')).toBe('Самая холодная зона — плечи. Разогреем в 2027? ❄');
  });

  // @invariant workout-session/recap-hottest-zone
  it('says the load was even, heats every bar alike and names no cold zone when every group has as many sets', () => {
    const muscles = {
      groups: (['chest', 'back', 'legs', 'shoulders', 'arms', 'core'] as const).map(group => ({ group, sets: 40 })),
      coldest: [],
    };
    const view = buildRecapChartSlides(RECAP, withDetails({ muscles }), t, 'en').muscles;

    expect(view?.hottest).toBe('Everywhere evenly');
    expect(buildRecapChartSlides(RECAP, withDetails({ muscles }), tRu, 'ru').muscles?.hottest).toBe('Везде поровну');
    expect(view?.bars.map(bar => bar.heat)).toEqual([0, 0, 0, 0, 0, 0]);
    expect(view?.bars.some(bar => bar.cold)).toBe(false);
    expect(view?.note).toBeNull();
  });

  // @invariant workout-session/recap-hottest-zone
  it('names every group tied at the most sets as the hottest and heats tied groups alike', () => {
    const muscles = {
      groups: [
        { group: 'chest' as const, sets: 30 },
        { group: 'legs' as const, sets: 30 },
        { group: 'back' as const, sets: 12 },
        { group: 'arms' as const, sets: 12 },
        { group: 'shoulders' as const, sets: 5 },
        { group: 'core' as const, sets: 0 },
      ],
      coldest: ['core' as const],
    };
    const view = buildRecapChartSlides(RECAP, withDetails({ muscles }), t, 'en').muscles;

    expect(view?.hottest).toBe('Chest and legs');
    expect(buildRecapChartSlides(RECAP, withDetails({ muscles }), tRu, 'ru').muscles?.hottest).toBe('Грудь и ноги');
    expect(view?.bars.map(bar => bar.heat)).toEqual([0, 0, 1, 1, 2, 3]);
  });

  it('leaves the muscle map out with only cardio and the progress out without growth', () => {
    const none = buildRecapChartSlides(RECAP, withDetails({ muscles: null, progress: null }), t, 'en');
    expect(none.muscles).toBeNull();
    expect(none.progress).toBeNull();
  });

  it('draws the progress line through the months with the exercise only', () => {
    const progress = buildRecapChartSlides(RECAP, DETAILS, t, 'en').progress;
    const chart = RECAP_PROGRESS_CHART;

    expect(progress?.points).toHaveLength(3);
    expect(progress?.points[0]).toEqual({ x: chart.left, y: chart.bottom });
    expect(progress?.last).toEqual({ x: chart.right, y: chart.top });
    expect(progress?.path.startsWith(`M${chart.left} ${chart.bottom} L`)).toBe(true);
    expect(progress?.months.map(month => month.label).join('')).toBe('JFMAMJJASOND');
  });

  it('tells the growth in kilograms and percent with the months in the interface language', () => {
    expect(buildRecapChartSlides(RECAP, DETAILS, t, 'en').progress?.growth).toBe('+25 kg (+31%) · January → December');
    expect(buildRecapChartSlides(RECAP, DETAILS, tRu, 'ru').progress?.growth).toBe('+25 кг (+31%) · январь → декабрь');
  });

  it('keeps the weights to the hundredth, as entered', () => {
    const quarter = withDetails({
      progress: {
        name: 'Barbell Squat',
        fromKilograms: 61.25,
        toKilograms: 63.5,
        fromMonth: 1,
        toMonth: 12,
        monthlyMaxKilograms: [61.25, null, null, null, null, null, null, null, null, null, null, 63.5],
      },
    });
    const progress = buildRecapChartSlides(RECAP, quarter, t, 'en').progress;
    expect(progress?.from).toBe('61.25');
    expect(progress?.growth.startsWith('+2.25 kg')).toBe(true);
  });

  it('never shows 0% for a muscle group with sets, nor 100% for one short of all', () => {
    const groups = (sets: number[]): Details['muscles'] => ({
      groups: (['chest', 'back', 'legs', 'shoulders', 'arms', 'core'] as const).map((group, index: number) => ({
        group,
        sets: sets[index] ?? 0,
      })),
      coldest: ['core'],
    });
    const percents = (sets: number[]): string[] | undefined =>
      buildRecapChartSlides(RECAP, withDetails({ muscles: groups(sets) }), t, 'en').muscles?.bars.map(
        bar => bar.percent,
      );

    expect(percents([150, 120, 90, 1, 0, 0])).toEqual(['42%', '33%', '25%', '1%', '0%', '0%']);
    expect(percents([400, 1, 0, 0, 0, 0])).toEqual(['99%', '1%', '0%', '0%', '0%', '0%']);
    expect(percents([40, 0, 0, 0, 0, 0])).toEqual(['100%', '0%', '0%', '0%', '0%', '0%']);
  });

  it('never shows +0% for a growth, and lets it pass 100%', () => {
    const growthOf = (fromKilograms: number, toKilograms: number): string | undefined =>
      buildRecapChartSlides(
        RECAP,
        withDetails({
          progress: {
            name: 'Barbell Squat',
            fromKilograms,
            toKilograms,
            fromMonth: 1,
            toMonth: 12,
            monthlyMaxKilograms: [
              fromKilograms,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              toKilograms,
            ],
          },
        }),
        t,
        'en',
      ).progress?.growth;

    expect(growthOf(200, 200.5)).toBe('+0.5 kg (+1%) · January → December');
    expect(growthOf(20, 50)).toBe('+30 kg (+150%) · January → December');
  });

  it('names the habit and the earliest workout in the format of the language', () => {
    const english = buildRecapChartSlides(RECAP, DETAILS, t, 'en').chronotype;
    const russian = buildRecapChartSlides(RECAP, DETAILS, tRu, 'ru').chronotype;

    expect(english.persona).toBe('Evening smith');
    expect(english.habit).toBe('Most often you came at 7:00 PM, and your favourite day is Thursday');
    expect(russian.habit).toBe('Твоё время — 19:00, а любимый день — четверг');
    expect(russian.earliest).toBe('Самая ранняя тренировка: 5:42, 14 марта. Мы видели.');
  });

  it('scales the hour columns to the busiest hour and lights the peak', () => {
    const { columns } = buildRecapChartSlides(RECAP, DETAILS, t, 'en').chronotype;

    expect(columns).toHaveLength(24);
    expect(columns[19]).toEqual({ hour: 19, scale: 1, peak: true });
    expect(columns[7]?.scale).toBe(0.25);
    expect(columns[0]?.scale).toBe(0);
  });

  it('draws a link per week of the streak up to the limit and keeps its dates on their days', () => {
    const streak = buildRecapChartSlides(RECAP, DETAILS, tRu, 'ru').streak;
    expect(streak.links).toBe(14);
    expect(streak.overflow).toBeNull();
    expect(streak.period).toBe('подряд, с 7 сентября по 13 декабря');

    const long = buildRecapChartSlides(
      RECAP,
      withDetails({ streak: { weeks: 20, from: '2026-01-05', to: '2026-05-24' } }),
      t,
      'en',
    ).streak;
    expect(long.links).toBe(16);
    expect(long.firstX).toBe(22);
    expect(streak.firstX).toBeGreaterThan(long.firstX);
    expect(long.overflow).toBe('+4');
    expect(long.weeks.unit).toBe('weeks');
  });
});
