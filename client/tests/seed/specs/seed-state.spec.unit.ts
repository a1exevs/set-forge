import { EXTRA_HISTORY_SESSIONS, isSeedState, type SeedState, seedState } from '../seed-state';

const ORIGIN = 'http://localhost:5300';
const USER = { email: 'someone@example.com', password: 'some-password' };

// The API as the seeding sees it: every list has one exercise of two sets, every session copies it.
function answer(path: string): unknown {
  if (path.endsWith('/auth/login')) {
    return { accessToken: 'token' };
  }
  if (path.endsWith('/workout-lists')) {
    return { id: 'list', exercises: [{ id: 'exercise', sets: 2 }] };
  }
  return { id: 'session', status: 'active', exercises: [{ id: 'exercise', sets: 2 }] };
}

const fetchMock = jest.fn(async (url: string, _init?: RequestInit) => ({
  ok: true,
  json: async (): Promise<unknown> => ({ resultCode: 0, data: answer(url), messages: [] }),
  text: async (): Promise<string> => '',
  headers: { get: (): string => 'refreshToken=value; Path=/; HttpOnly' },
}));

function requests(): string[] {
  return fetchMock.mock.calls.map(([url, init]) => `${init?.method} ${url.replace(`${ORIGIN}/api/1.0`, '')}`);
}

function count(prefix: string): number {
  return requests().filter(request => request.startsWith(prefix)).length;
}

async function seed(state: SeedState): Promise<void> {
  await seedState(state, ORIGIN, USER);
}

describe('seedState', () => {
  beforeEach(() => {
    fetchMock.mockClear();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  it('leaves the user of "empty" unregistered', async () => {
    await seed('empty');

    expect(requests()).toEqual([]);
  });

  it('only registers the user of "user", with both consents', async () => {
    await seed('user');

    expect(requests()).toEqual(['POST /auth/registration']);
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({
      ...USER,
      consent: true,
      termsAccepted: true,
    });
  });

  it('gives "data" two lists and one session with every set logged', async () => {
    await seed('data');

    expect(requests().slice(0, 2)).toEqual(['POST /auth/registration', 'POST /auth/login']);
    expect(count('POST /workout-lists')).toBe(2);
    expect(count('POST /workout-sessions')).toBe(1);
    expect(count('PATCH /workout-sessions/session/exercises/exercise/progress')).toBe(2);
  });

  it('signs the requests of a registered user with the token and the cookie of login', async () => {
    await seed('data');

    const headers = fetchMock.mock.calls[2]?.[1]?.headers as Record<string, string>;
    expect(headers.Authorization).toBe('Bearer token');
    expect(headers.Cookie).toBe('refreshToken=value');
  });

  it('adds to "active-session" a second session with one set logged', async () => {
    await seed('active-session');

    expect(count('POST /workout-lists')).toBe(2);
    expect(count('POST /workout-sessions')).toBe(2);
    expect(count('PATCH')).toBe(3);
  });

  it('adds to "history" a third list finished enough times for a second page', async () => {
    await seed('history');

    expect(count('POST /workout-lists')).toBe(3);
    expect(count('POST /workout-sessions')).toBe(1 + EXTRA_HISTORY_SESSIONS);
  });

  it('fails with the message of the API when a request is refused', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ resultCode: 1, data: null, messages: ['The email is taken'] }),
      text: async () => '',
      headers: { get: () => '' },
    });

    await expect(seed('user')).rejects.toThrow('POST /auth/registration failed: The email is taken');
  });
});

describe('isSeedState', () => {
  it('knows the seed states and not the presets only a stand has', () => {
    expect(isSeedState('active-session')).toBe(true);
    expect(isSeedState('reconsent')).toBe(false);
  });
});
