import type { SetsProgress } from './demo-state';

/** The progress of the workout in words, for those who do not see the ring. */
export const setsDoneText = (text: string, { done, count }: SetsProgress): string =>
  text.replace('{{done}}', String(done)).replace('{{count}}', String(count));
