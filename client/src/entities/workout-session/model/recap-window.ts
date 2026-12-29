export { resolveRecapYear } from '@set-forge/ui';

/** The IANA time zone of the device, the one the recap figures are counted in. */
export function deviceTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
