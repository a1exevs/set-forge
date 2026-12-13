import { createSnowflakes, type Snowflake } from '../snowflakes';

// A fixed sequence: the same snow on every run
const sequence = (values: number[]): (() => number) => {
  let index = 0;
  return (): number => values[index++ % values.length] ?? 0;
};

describe('createSnowflakes', () => {
  it('makes the asked number of flakes inside their ranges', () => {
    const flakes = createSnowflakes(40);

    expect(flakes).toHaveLength(40);
    flakes.forEach((flake: Snowflake) => {
      expect(flake.left).toBeGreaterThanOrEqual(0);
      expect(flake.left).toBeLessThanOrEqual(100);
      expect(flake.size).toBeGreaterThanOrEqual(2);
      expect(flake.size).toBeLessThanOrEqual(6);
      expect(flake.delay).toBeLessThanOrEqual(0);
      expect(-flake.delay).toBeLessThanOrEqual(flake.duration);
    });
  });

  it('draws the same snow from the same random sequence', () => {
    const values = [0.1, 0.5, 0.9, 0.3, 0.7, 0.2];
    expect(createSnowflakes(3, sequence(values))).toEqual(createSnowflakes(3, sequence(values)));
  });
});
