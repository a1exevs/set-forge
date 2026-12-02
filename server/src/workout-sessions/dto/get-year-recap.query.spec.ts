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

  it.each([1999, 2101, 2026.5])('rejects the year %p', async year => {
    const errors = await validateDto(GetYearRecapQuery.Dto, { year, timeZone: 'UTC' });
    expect(errors.some(error => error.property === 'year')).toBe(true);
  });

  it('rejects an unknown time zone with its code', async () => {
    const errors = await validateDto(GetYearRecapQuery.Dto, { year: 2026, timeZone: 'Mars/Olympus' });
    expect(errors[0]?.property).toBe('timeZone');
    expect(errors[0]?.constraints?.isTimeZone).toBe(ErrorMessages.MUST_BE_A_TIME_ZONE);
  });
});
