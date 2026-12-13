import { ErrorMessages } from '@common/constants';
import { validateDto } from '@test/unit/helpers';
import { GetYearRecapQuery } from '@workout-sessions/dto/get-year-recap.query';

describe('GetYearRecapQuery.Dto', () => {
  it('accepts a year and an IANA time zone', async () => {
    const errors = await validateDto(GetYearRecapQuery.Dto, { year: 2026, timeZone: 'Europe/Moscow' });
    expect(errors).toHaveLength(0);
  });

  it('rejects a missing year and time zone', async () => {
    const errors = await validateDto(GetYearRecapQuery.Dto, {} as GetYearRecapQuery.Dto);
    expect(errors.map(error => error.property).sort()).toEqual(['timeZone', 'year']);
  });

  it.each([1999, 2026.5])('rejects the year %p', async year => {
    const errors = await validateDto(GetYearRecapQuery.Dto, { year, timeZone: 'UTC' });
    expect(errors.some(error => error.property === 'year')).toBe(true);
  });

  describe('the latest year', () => {
    afterEach(() => {
      jest.useRealTimers();
    });

    it('moves with the current UTC year', () => {
      expect(GetYearRecapQuery.latestYear(new Date('2101-12-31T23:59:59Z'))).toBe(2102);
    });

    it('accepts the next year and rejects the one after it, with the bound in the params', async () => {
      jest.useFakeTimers({ now: new Date('2101-12-20T12:00:00Z') });
      expect(await validateDto(GetYearRecapQuery.Dto, { year: 2102, timeZone: 'UTC' })).toHaveLength(0);

      const errors = await validateDto(GetYearRecapQuery.Dto, { year: 2103, timeZone: 'UTC' });
      expect(errors[0]?.property).toBe('year');
      expect(errors[0]?.contexts?.max).toEqual({ code: 'NUMERIC_MUST_NOT_BE_GREATER_THAN_N', params: { max: 2102 } });
    });
  });

  it('rejects an unknown time zone with its code', async () => {
    const errors = await validateDto(GetYearRecapQuery.Dto, { year: 2026, timeZone: 'Mars/Olympus' });
    expect(errors[0]?.property).toBe('timeZone');
    expect(errors[0]?.constraints?.isTimeZone).toBe(ErrorMessages.MUST_BE_A_TIME_ZONE);
  });
});
