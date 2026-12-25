/** Random numbers from 0 to 1 that follow from the seed: the same on every device (FNV-1a into mulberry32). */
export const createRandom = (seed: string): (() => number) => {
  let state = 0x811c9dc5;
  for (const char of seed) {
    state = Math.imul(state ^ (char.codePointAt(0) ?? 0), 0x01000193);
  }
  return (): number => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
};

/** The items in an order that follows from the seed. */
export const shuffled = <T>(items: readonly T[], seed: string): T[] => {
  const random = createRandom(seed);
  return items
    .map(item => ({ item, weight: random() }))
    .sort((a, b) => a.weight - b.weight)
    .map(({ item }) => item);
};
