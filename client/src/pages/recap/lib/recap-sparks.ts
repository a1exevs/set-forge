export type Spark = { x: number; y: number; vx: number; vy: number; radius: number; phase: number };

export type Rgb = [number, number, number];

export const SPARK_COUNT = 46;

// The theme may change while the sparks fly: its colours are read again this often
export const SPARK_COLOUR_READ_FRAMES = 60;

export const SPARK_MAX_PIXEL_RATIO = 2;

/** A spark at a random place: anywhere on the first frame, at the bottom edge once the first ones rise out. */
export function spawnSpark(
  width: number,
  height: number,
  anywhere: boolean,
  random: () => number = Math.random,
): Spark {
  return {
    x: random() * width,
    y: anywhere ? random() * height : height + 4,
    vy: 0.25 + random() * 0.6,
    vx: (random() - 0.5) * 0.3,
    radius: 0.8 + random() * 1.8,
    phase: random() * Math.PI * 2,
  };
}

/** One frame up: a spark drifts on a slow sway and is replaced once it leaves the top. */
export function stepSpark(spark: Spark, width: number, height: number, random: () => number = Math.random): Spark {
  const phase = spark.phase + 0.02;
  const y = spark.y - spark.vy;
  if (y < -6) {
    return spawnSpark(width, height, false, random);
  }
  return { ...spark, phase, y, x: spark.x + spark.vx + Math.sin(phase) * 0.25 };
}

export function parseHexColor(value: string): Rgb | null {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(value.trim());
  if (!match) {
    return null;
  }
  return [parseInt(match[1] ?? '0', 16), parseInt(match[2] ?? '0', 16), parseInt(match[3] ?? '0', 16)];
}

/** The colour of a spark at `cooled` (0 at the forge, 1 at the top): hot fades into cool, brightest midway. */
export function sparkFill(hot: Rgb, cool: Rgb, cooled: number): string {
  const mix = (from: number, to: number): number => Math.round(from + (to - from) * cooled);
  const alpha = 0.25 + 0.5 * (1 - Math.abs(cooled - 0.5));
  return `rgba(${mix(hot[0], cool[0])}, ${mix(hot[1], cool[1])}, ${mix(hot[2], cool[2])}, ${alpha.toFixed(2)})`;
}
