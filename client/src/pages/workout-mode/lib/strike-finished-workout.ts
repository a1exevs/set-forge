import { strike } from '@shared/lib';

/** Three strikes over the finished workout: where, in shares of the window, and when. */
const STRIKES = [
  { x: 0.5, y: 0.6, afterMs: 0 },
  { x: 0.25, y: 0.5, afterMs: 180 },
  { x: 0.75, y: 0.5, afterMs: 360 },
];

export const strikeFinishedWorkout = (): void =>
  STRIKES.forEach(({ x, y, afterMs }) => {
    setTimeout((): void => strike({ x: innerWidth * x, y: innerHeight * y }, 'ember'), afterMs);
  });
