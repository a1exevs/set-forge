/** Everything that draws the items, in one script: not a part of the first load. */
export const loadForging = (): Promise<typeof import('./drawn-parts')> => import('./drawn-parts');
