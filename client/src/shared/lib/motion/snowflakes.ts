export type Snowflake = {
  /** Where across the screen it falls, in percent of the width. */
  left: number;
  size: number;
  /** Seconds for one fall from the top to the bottom. */
  duration: number;
  /** Negative: the flake is already part-way down when the snow starts, so the screen is never empty. */
  delay: number;
  /** How far it sways left and right while falling, in pixels. */
  sway: number;
  opacity: number;
};

/** A light snow: enough to notice, few enough to stay behind the page. */
export const SNOWFALL_DEFAULT_COUNT = 40;

const SIZE = { min: 2, max: 6 };
const DURATION = { min: 9, max: 18 };
const SWAY = { min: 8, max: 32 };
const OPACITY = { min: 0.45, max: 0.95 };

const between = (random: () => number, range: { min: number; max: number }): number =>
  range.min + random() * (range.max - range.min);

/** The flakes of a snowfall drawn once; `random` is injectable so the same snow can be drawn again. */
export function createSnowflakes(count: number, random: () => number = Math.random): Snowflake[] {
  return Array.from({ length: count }, (): Snowflake => {
    const duration = between(random, DURATION);
    return {
      left: random() * 100,
      size: between(random, SIZE),
      duration,
      delay: -random() * duration,
      sway: between(random, SWAY),
      opacity: between(random, OPACITY),
    };
  });
}
