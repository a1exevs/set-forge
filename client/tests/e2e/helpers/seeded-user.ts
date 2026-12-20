import { randomUUID } from 'node:crypto';

import { E2E_SERVER_ORIGIN } from 'tests/e2e/stack/ports';
import { type SeedState, seedState, type SeedUser } from 'tests/seed/seed-state';

/** A fresh user in `state` on the API of this run; `empty` gives credentials nobody has registered. */
export async function seedUser(state: SeedState): Promise<SeedUser> {
  const user: SeedUser = { email: `e2e-${randomUUID()}@example.com`, password: '12345678' };
  await seedState(state, E2E_SERVER_ORIGIN, user);
  return user;
}
