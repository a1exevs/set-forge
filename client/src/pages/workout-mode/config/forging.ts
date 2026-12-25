import type { ForgedStage, ForgingPhase } from '@entities/forged-item';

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

/** The strikes up to the stage the workout has earned; three a second at most, so the flashes harm nobody. */
export const STRIKES: Record<ForgedStage, Strike[]> = {
  ingot: [{ step: 'forged', afterMs: 700, sparks: 2 }],
  unfinished: [
    { step: 'rough', afterMs: 500, sparks: 2 },
    { step: 'forged', afterMs: 1100, sparks: 3 },
  ],
  finished: [
    { step: 'rough', afterMs: 500, sparks: 2 },
    { step: 'closer', afterMs: 950, sparks: 3 },
    { step: 'forged', afterMs: 1400, sparks: 6 },
    { step: 'stamped', afterMs: 2250, sparks: 5 },
  ],
};
