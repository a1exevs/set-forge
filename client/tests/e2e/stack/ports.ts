/**
 * The ports of this e2e run: those of the slot `run-e2e.ts` claimed, passed in the environment, or the defaults of
 * `ports.json` when nothing claimed one (CI).
 */

import ports from 'tests/e2e/stack/ports.json';

export const E2E_CLIENT_PORT = Number(process.env.E2E_CLIENT_PORT ?? ports.clientPort);
export const E2E_SERVER_PORT = Number(process.env.E2E_SERVER_PORT ?? ports.serverPort);

export const E2E_CLIENT_ORIGIN = `http://localhost:${E2E_CLIENT_PORT}`;
export const E2E_SERVER_ORIGIN = `http://localhost:${E2E_SERVER_PORT}`;
export const E2E_HEALTH_URL = `${E2E_SERVER_ORIGIN}/api/1.0/health`;
