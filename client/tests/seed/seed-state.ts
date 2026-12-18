/**
 * The states a user can be put into, built through the public API — the same validation and business rules a user
 * goes through — so a seeded state is never one the app could not reach.
 *
 * Plain Node and the Playwright transform both load this file, so it imports nothing.
 */

export type SeedUser = { email: string; password: string };

export const SEED_STATES = ['empty', 'user', 'data', 'active-session', 'history'] as const;

export type SeedState = (typeof SEED_STATES)[number];

export function isSeedState(value: string): value is SeedState {
  return (SEED_STATES as readonly string[]).includes(value);
}

/** History loads 20 sessions a page: 1 + 24 completed sessions make the second page. */
export const EXTRA_HISTORY_SESSIONS = 24;

type Envelope<T> = { resultCode: number; data: T | null; messages: string[] };

/** What the API needs from a signed-in user: the Bearer token and the `refreshToken` cookie login has set. */
type Auth = { accessToken: string; cookie: string };

async function call<T>(
  serverOrigin: string,
  method: 'POST' | 'PATCH',
  path: string,
  body?: unknown,
  auth?: Auth,
): Promise<{ data: T; cookie: string }> {
  const response = await fetch(`${serverOrigin}/api/1.0${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(auth ? { Authorization: `Bearer ${auth.accessToken}`, Cookie: auth.cookie } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`${method} ${path} failed: ${response.status} ${await response.text()}`);
  }
  const envelope = (await response.json()) as Envelope<T>;
  if (envelope.resultCode !== 0 || envelope.data === null) {
    throw new Error(`${method} ${path} failed: ${envelope.messages.join('; ')}`);
  }
  // `refreshToken=<value>; Path=/; HttpOnly; …` → the `refreshToken=<value>` pair a later request sends back.
  const cookie = response.headers.get('set-cookie')?.split(';')[0] ?? '';
  return { data: envelope.data, cookie };
}

async function register(serverOrigin: string, user: SeedUser): Promise<void> {
  await call(serverOrigin, 'POST', '/auth/registration', {
    email: user.email,
    password: user.password,
    consent: true,
    termsAccepted: true,
  });
}

async function login(serverOrigin: string, user: SeedUser): Promise<Auth> {
  const { data, cookie } = await call<{ accessToken: string }>(serverOrigin, 'POST', '/auth/login', {
    email: user.email,
    password: user.password,
  });
  return { accessToken: data.accessToken, cookie };
}

type SeededExercise = { id: string; sets: number };
type SeededList = { id: string; exercises: SeededExercise[] };
type SeededSession = { id: string; status: string; exercises: SeededExercise[] };

const PUSH_DAY = {
  name: 'Push Day',
  description: 'Chest, shoulders, triceps',
  exercises: [
    { name: 'Bench Press', muscleGroup: 'chest', weight: 80, reps: 10, sets: 3 },
    { name: 'Overhead Press', muscleGroup: 'shoulders', weight: 40, reps: 8, sets: 3 },
    { name: 'Triceps Pushdown', muscleGroup: 'arms', weight: 25, reps: 12, sets: 2 },
  ],
};

const LEG_DAY = {
  name: 'Leg Day',
  description: '',
  exercises: [
    { name: 'Squat', muscleGroup: 'legs', weight: 100, reps: 5, sets: 5 },
    { name: 'Romanian Deadlift', muscleGroup: 'legs', weight: 80, reps: 8, sets: 3 },
  ],
};

const PLANK = {
  name: 'Plank',
  description: 'One set, for a long history',
  exercises: [{ name: 'Plank', muscleGroup: 'core', weight: 0, reps: 1, sets: 1 }],
};

/** Starts a session of the list and logs every set, which finishes the session by itself. */
async function completeSession(serverOrigin: string, workoutListId: string, auth: Auth): Promise<void> {
  const { data: session } = await call<SeededSession>(
    serverOrigin,
    'POST',
    '/workout-sessions',
    { workoutListId },
    auth,
  );
  for (const exercise of session.exercises) {
    for (let set = 0; set < exercise.sets; set += 1) {
      await call<SeededSession>(
        serverOrigin,
        'PATCH',
        `/workout-sessions/${session.id}/exercises/${exercise.id}/progress`,
        undefined,
        auth,
      );
    }
  }
}

/** Two lists and one completed session of the first; returns the first list. */
async function seedData(serverOrigin: string, auth: Auth): Promise<string> {
  const { data: pushDay } = await call<SeededList>(serverOrigin, 'POST', '/workout-lists', PUSH_DAY, auth);
  await call<SeededList>(serverOrigin, 'POST', '/workout-lists', LEG_DAY, auth);
  await completeSession(serverOrigin, pushDay.id, auth);
  return pushDay.id;
}

/** Starts a session of the list and logs one set of its first exercise; the session stays active. */
async function startSession(serverOrigin: string, workoutListId: string, auth: Auth): Promise<void> {
  const { data: session } = await call<SeededSession>(
    serverOrigin,
    'POST',
    '/workout-sessions',
    { workoutListId },
    auth,
  );
  const [first] = session.exercises;
  if (first) {
    await call<SeededSession>(
      serverOrigin,
      'PATCH',
      `/workout-sessions/${session.id}/exercises/${first.id}/progress`,
      undefined,
      auth,
    );
  }
}

async function seedHistory(serverOrigin: string, auth: Auth): Promise<void> {
  const { data: plank } = await call<SeededList>(serverOrigin, 'POST', '/workout-lists', PLANK, auth);
  for (let index = 0; index < EXTRA_HISTORY_SESSIONS; index += 1) {
    await completeSession(serverOrigin, plank.id, auth);
  }
}

/** Puts `user` into `state` on the API at `serverOrigin`; `empty` leaves the user unregistered. */
export async function seedState(state: SeedState, serverOrigin: string, user: SeedUser): Promise<void> {
  if (state === 'empty') {
    return;
  }
  await register(serverOrigin, user);
  if (state === 'user') {
    return;
  }
  const auth = await login(serverOrigin, user);
  const pushDayId = await seedData(serverOrigin, auth);
  if (state === 'active-session') {
    await startSession(serverOrigin, pushDayId, auth);
  }
  if (state === 'history') {
    await seedHistory(serverOrigin, auth);
  }
}
