import {
  dayNumberOf,
  isoDateOf,
  localDateOf,
  toLocalDateTime,
  utcSearchRangeOf,
  weekBounds,
  weekdayOf,
  weekIndexInYear,
  weeksTouched,
} from '@workout-sessions/year-recap/local-time';

describe('local-time', () => {
  describe('toLocalDateTime', () => {
    it('should split an instant in a zone east of UTC', () => {
      const local = toLocalDateTime(new Date('2026-03-14T02:42:00.000Z'), 'Europe/Moscow');

      expect(local).toMatchObject({ year: 2026, month: 3, day: 14, hour: 5, minute: 42, weekday: 5 });
    });

    it('should move an instant to the previous local day in a zone west of UTC', () => {
      const local = toLocalDateTime(new Date('2026-06-03T03:30:00.000Z'), 'America/Los_Angeles');

      expect(local).toMatchObject({ year: 2026, month: 6, day: 2, hour: 20, minute: 30, weekday: 1 });
    });

    it('should cache a zone under its canonical name, whatever casing the request used', () => {
      const instant = new Date('2026-03-14T02:42:00.000Z');
      const constructed = jest.spyOn(Intl, 'DateTimeFormat');
      try {
        expect(toLocalDateTime(instant, 'aUsTrAlIa/pErTh')).toMatchObject({ day: 14, hour: 10, minute: 42 });
        expect(constructed).toHaveBeenCalledTimes(1);

        // The canonical name finds the formatter the odd casing made; a casing is never a key of its own
        toLocalDateTime(instant, 'Australia/Perth');
        expect(constructed).toHaveBeenCalledTimes(1);
        expect(toLocalDateTime(instant, 'aUsTrAlIa/pErTh')).toMatchObject({ day: 14, hour: 10 });
        expect(constructed).toHaveBeenCalledTimes(2);
        toLocalDateTime(instant, 'Australia/Perth');
        expect(constructed).toHaveBeenCalledTimes(2);
      } finally {
        constructed.mockRestore();
      }
    });

    it('should cross the new year by the local date', () => {
      const local = toLocalDateTime(new Date('2026-12-31T22:30:00.000Z'), 'Asia/Tokyo');

      expect(local).toMatchObject({ year: 2027, month: 1, day: 1, hour: 7 });
    });

    it('should give hour 0, not 24, at local midnight', () => {
      const local = toLocalDateTime(new Date('2026-05-01T00:00:00.000Z'), 'UTC');

      expect(local.hour).toBe(0);
      expect(local.dayNumber).toBe(dayNumberOf(2026, 5, 1));
    });
  });

  describe('day numbers', () => {
    it('should count weekdays from Monday', () => {
      expect(weekdayOf(dayNumberOf(2026, 1, 1))).toBe(3);
      expect(weekdayOf(dayNumberOf(2026, 12, 28))).toBe(0);
      expect(weekdayOf(dayNumberOf(1969, 12, 28))).toBe(6);
    });

    it('should turn a day number back into a date', () => {
      const dayNumber = dayNumberOf(2026, 9, 8);

      expect(localDateOf(dayNumber)).toEqual({ year: 2026, month: 9, day: 8 });
      expect(isoDateOf(dayNumber)).toBe('2026-09-08');
    });
  });

  describe('weeks of a year', () => {
    it('should start week 0 in the December before when 1 January is not a Monday', () => {
      expect(weekIndexInYear(dayNumberOf(2025, 12, 29), 2026)).toBe(0);
      expect(weekIndexInYear(dayNumberOf(2026, 1, 4), 2026)).toBe(0);
      expect(weekIndexInYear(dayNumberOf(2026, 1, 5), 2026)).toBe(1);
    });

    it('should touch 53 weeks in a full 2026', () => {
      expect(weeksTouched(2026, dayNumberOf(2026, 12, 31))).toBe(53);
    });

    it('should count only the weeks up to the last day of a year still running', () => {
      expect(weeksTouched(2026, dayNumberOf(2026, 12, 16))).toBe(51);
    });

    it('should touch no weeks when the period has not started', () => {
      expect(weeksTouched(2026, dayNumberOf(2025, 12, 31))).toBe(0);
    });

    it('should clamp the bounds of the edge weeks to the year', () => {
      expect(weekBounds(0, 2026)).toEqual({ first: dayNumberOf(2026, 1, 1), last: dayNumberOf(2026, 1, 4) });
      expect(weekBounds(52, 2026)).toEqual({ first: dayNumberOf(2026, 12, 28), last: dayNumberOf(2026, 12, 31) });
      expect(weekBounds(36, 2026)).toEqual({ first: dayNumberOf(2026, 9, 7), last: dayNumberOf(2026, 9, 13) });
    });
  });

  describe('utcSearchRangeOf', () => {
    it('should widen the UTC year by the largest zone offsets', () => {
      expect(utcSearchRangeOf(2026)).toEqual({
        from: new Date('2025-12-31T10:00:00.000Z'),
        to: new Date('2027-01-01T14:00:00.000Z'),
      });
    });
  });
});
