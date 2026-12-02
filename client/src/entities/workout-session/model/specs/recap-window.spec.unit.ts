import { deviceTimeZone, resolveRecapYear } from '../recap-window';

describe('resolveRecapYear', () => {
  // @invariant workout-session/recap-window
  it.each([
    [new Date(2026, 11, 14, 23, 59), null],
    [new Date(2026, 11, 15, 0, 0), 2026],
    [new Date(2026, 11, 31, 23, 59), 2026],
    [new Date(2027, 0, 1, 0, 0), 2026],
    [new Date(2027, 0, 15, 23, 59), 2026],
    [new Date(2027, 0, 16, 0, 0), null],
    [new Date(2026, 6, 1, 12, 0), null],
  ])('should give %s the covered year %p', (now, year) => {
    expect(resolveRecapYear(now)).toBe(year);
  });
});

describe('deviceTimeZone', () => {
  it('should name the IANA zone the runtime resolves', () => {
    expect(deviceTimeZone()).toBe(Intl.DateTimeFormat().resolvedOptions().timeZone);
  });
});
