import { SOURCE_CODE_URL } from './app-paths';

/** Where the source of each outlined part of the page is, by its path in the repository. */
export const PART_SOURCES = {
  heading: 'landing/src/page/rolled-heading',
  program: 'landing/src/demo/program',
  training: 'packages/ui/src/workout/workout-session-exercise-card',
  record: 'packages/ui/src/workout/workout-record',
  save: 'landing/src/demo/program-file.ts',
  hood: 'landing/src/page/engineering',
};

export type PartId = keyof typeof PART_SOURCES;

export const partSourceUrl = (id: PartId): string => `${SOURCE_CODE_URL}/tree/develop/${PART_SOURCES[id]}`;
