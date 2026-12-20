/**
 * Playwright webServer entry: ephemeral MySQL (Testcontainers) → migrate/seed → Nest on E2E_SERVER_PORT.
 * Stays alive until Playwright sends SIGTERM/SIGINT, then stops Nest and the container.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { assertDockerAvailable, assertPortFree, CLIENT_ROOT, startApiStack } from './api-stack.ts';
import { recordContainers } from '../../stand/stand-registry.ts';

// Plain Node runs this file, so it reads ports.json itself instead of the `tests/...` alias of ports.ts.
const defaults = JSON.parse(readFileSync(join(import.meta.dirname, 'ports.json'), 'utf8')) as {
  clientPort: number;
  serverPort: number;
};

// The slot `run-e2e.ts` claimed for this run; without one (CI) the defaults stand.
const slot = process.env.E2E_SLOT === undefined ? null : Number(process.env.E2E_SLOT);
const ports = {
  clientPort: Number(process.env.E2E_CLIENT_PORT ?? defaults.clientPort),
  serverPort: Number(process.env.E2E_SERVER_PORT ?? defaults.serverPort),
};

const E2E_CLIENT_ORIGIN = `http://localhost:${ports.clientPort}`;

function log(message: string): void {
  // eslint-disable-next-line no-console
  console.log(`[e2e-stack] ${message}`);
}

async function main(): Promise<void> {
  assertDockerAvailable('run `npm run client:test:e2e` again');
  await assertPortFree(
    ports.serverPort,
    'Stop the process on that port (likely a leftover Nest from a previous e2e run) and retry.',
  );

  const stack = await startApiStack({
    serverPort: ports.serverPort,
    clientOrigin: E2E_CLIENT_ORIGIN,
    log,
    // Recorded for the run's owner: this process is killed with no chance to remove them itself.
    onContainers: containerIds => (slot === null ? undefined : recordContainers(CLIENT_ROOT, slot, containerIds)),
  });

  const shutdown = async (exitCode: number): Promise<void> => {
    await stack.stop();
    process.exit(exitCode);
  };

  process.on('SIGTERM', () => {
    void shutdown(0);
  });
  process.on('SIGINT', () => {
    void shutdown(0);
  });

  stack.nest.on('exit', code => {
    void shutdown(code ?? 1);
  });
}

main().catch((err: unknown) => {
  // eslint-disable-next-line no-console
  console.error('[e2e-stack] Failed to start API stack:', err);
  process.exit(1);
});
