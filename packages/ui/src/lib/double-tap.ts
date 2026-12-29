const DOUBLE_TAP_MS = 300;

/** Whether a tap at `now` makes a double tap with the one at `previous`; both in milliseconds. */
export const isDoubleTap = (previous: number | undefined, now: number): boolean =>
  previous !== undefined && now > previous && now - previous < DOUBLE_TAP_MS;
