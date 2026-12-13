import { deviceTimeZone, resolveRecapYear } from './recap-window';
import { useYearRecapQuery } from './use-workout-session-queries';

export type YearRecapAvailability = {
  /** The year the recap covers today, or `null` outside the window. */
  year: number | null;
  /** The recap is open and has something to show: at least one completed workout session of the year. */
  available: boolean;
};

/** Whether the recap can be opened now, by the device's date and the server's answer; no request outside the window. */
export function useYearRecapAvailability(enabled = true, now: Date = new Date()): YearRecapAvailability {
  const year = resolveRecapYear(now);
  const { data } = useYearRecapQuery(year ?? 0, deviceTimeZone(), enabled && year !== null);
  return { year, available: year !== null && data !== undefined && data.version !== 'none' };
}
