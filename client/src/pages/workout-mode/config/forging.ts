import type { ForgingPhase } from '@entities/forged-item';

/** `done` is the result shown at once, with nothing left to move. */
export type ForgingStep = 'ingot' | 'rough' | 'closer' | 'forged' | 'stamped' | 'done';

/** What the picture shows at a step. */
export const FORGING_PHASES: Record<ForgingStep, ForgingPhase> = {
  ingot: 'ingot',
  rough: 'rough',
  closer: 'closer',
  forged: 'cooling',
  stamped: 'cooling',
  done: 'cold',
};

type Strike = { step: ForgingStep; afterMs: number; sparks: number };

/** Three strikes shape the item, the last one stamps it; three a second at most, so the flashes harm nobody. */
export const STRIKES: Strike[] = [
  { step: 'rough', afterMs: 500, sparks: 2 },
  { step: 'closer', afterMs: 950, sparks: 3 },
  { step: 'forged', afterMs: 1400, sparks: 6 },
  { step: 'stamped', afterMs: 2250, sparks: 5 },
];
