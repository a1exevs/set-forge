import { type ForgedItem, ITEM_IDS, METALS, STAMPS } from '@set-forge/ui';

const pick = <T>(values: readonly [T, ...T[]], index: number): T => values[index % values.length] ?? values[0];

/** What a workout of the page has forged: the moment of its end is as good as a random number, and one for all. */
export const forgedBy = (finishedAt: number): ForgedItem => ({
  item: pick(ITEM_IDS, finishedAt),
  metal: pick(METALS, Math.floor(finishedAt / ITEM_IDS.length)),
  stage: 'finished',
  stamp: pick(STAMPS, Math.floor(finishedAt / (ITEM_IDS.length * METALS.length))),
});
