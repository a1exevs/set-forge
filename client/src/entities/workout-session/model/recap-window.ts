const WINDOW_OPENS_DAY = 15;
const WINDOW_CLOSES_DAY = 15;
const DECEMBER = 11;
const JANUARY = 0;

/**
 * The year the recap covers on `now` by the device's calendar, or `null` outside the window
 * (workout-session/recap-window).
 */
export function resolveRecapYear(now: Date): number | null {
  const month = now.getMonth();
  const day = now.getDate();
  if (month === DECEMBER && day >= WINDOW_OPENS_DAY) {
    return now.getFullYear();
  }
  if (month === JANUARY && day <= WINDOW_CLOSES_DAY) {
    return now.getFullYear() - 1;
  }
  return null;
}

/** The IANA time zone of the device, the one the recap figures are counted in. */
export function deviceTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
