/**
 * The states a stand starts in. Each preset builds its data through the public API — the same validation and
 * business rules a user goes through — so a preset never holds a state the app could not reach. The one exception,
 * `reconsent`, writes the accepted versions of an older release, which a release never lets the API stamp.
 */
import { EXTRA_HISTORY_SESSIONS, isSeedState, seedState } from '../seed/seed-state.ts';

/** Test values for a throwaway database: the stand's MySQL lives only as long as the stand. */
export const STAND_USER = { email: 'stand-user@set-forge.test', password: 'stand-password' } as const;

/** The production limit of sign-in attempts a minute; the stand's env raises it for the other presets. */
const PRODUCTION_SIGN_IN_ATTEMPTS_PER_MINUTE = '20';

export const STAND_PRESETS = {
  empty: 'no users — for flows that start from registration',
  user: `a registered user ${STAND_USER.email} without data`,
  data: `a registered user ${STAND_USER.email} with two workout lists and one completed session`,
  'active-session': `the data of "data" plus an active session of Push Day with one set of Bench Press logged — resync after a list edit`,
  history: `the data of "data" plus a one-set list finished ${EXTRA_HISTORY_SESSIONS} times — history has a second page`,
  reconsent: `the user of "user", whose accepted version of every document is one below the current — the re-consent gate after login`,
  'rate-limit': `the user of "user" and a server with the production limit of sign-in attempts a minute; requests may carry X-Forwarded-For`,
} as const;

export type StandPreset = keyof typeof STAND_PRESETS;

export function isStandPreset(value: string): value is StandPreset {
  return Object.hasOwn(STAND_PRESETS, value);
}

/** The server configuration a preset moves to once its data is in: the production limit would stop its own sign-ins. */
export function presetServerEnv(preset: StandPreset): Record<string, string> | null {
  if (preset === 'rate-limit') {
    return { SIGN_IN_ATTEMPTS_PER_MINUTE: PRODUCTION_SIGN_IN_ATTEMPTS_PER_MINUTE };
  }
  return null;
}

/** Turns the user's acceptance into one of the previous release (session/version-follows-text). */
async function acceptPreviousVersions(executeSql: (sql: string) => Promise<void>): Promise<void> {
  await executeSql(
    'UPDATE users SET accepted_terms_version = accepted_terms_version - 1, ' +
      `accepted_privacy_version = accepted_privacy_version - 1 WHERE email = '${STAND_USER.email}'`,
  );
}

/** Builds the preset's data and returns what to tell the person or agent who uses the stand. */
export async function applyPreset(
  preset: StandPreset,
  serverOrigin: string,
  executeSql: (sql: string) => Promise<void>,
): Promise<string[]> {
  // The presets beyond the seed states start from a registered user and add what only the stand can.
  await seedState(isSeedState(preset) ? preset : 'user', serverOrigin, STAND_USER);
  if (preset === 'empty') {
    return [];
  }
  if (preset === 'reconsent') {
    await acceptPreviousVersions(executeSql);
  }
  const notes = [`log in as ${STAND_USER.email} / ${STAND_USER.password}`];
  if (preset === 'reconsent') {
    notes.push('the user accepted the previous document versions: the re-consent gate opens after login');
  }
  if (preset === 'rate-limit') {
    notes.push(
      `sign-in allows ${PRODUCTION_SIGN_IN_ATTEMPTS_PER_MINUTE} attempts a minute per address; the API takes the address from X-Forwarded-For`,
    );
  }
  return notes;
}
