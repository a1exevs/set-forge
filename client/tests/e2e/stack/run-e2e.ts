/**
 * Runs the Playwright e2e suite on the ports of a free slot of the stand registry, so runs from several checkouts —
 * and the stands next to them — never meet on a port. The slot is held for the whole run and freed when Playwright
 * exits, whatever the result. Arguments go to `playwright test` as they are.
 *
 * CI runs one suite on a clean machine: it keeps the default ports of `ports.json` and claims nothing.
 */
import { CLIENT_ROOT, killProcessTree, spawnCommand } from './api-stack.ts';
import { type StandEntry } from '../../stand/stand-entry.ts';
import {
  claimSlot,
  currentBranch,
  currentWorktree,
  findStand,
  releaseSlot,
  removeLeftovers,
  taskOfBranch,
} from '../../stand/stand-registry.ts';

function log(message: string): void {
  // eslint-disable-next-line no-console
  console.log(`[e2e] ${message}`);
}

async function claim(): Promise<StandEntry | null> {
  if (process.env.CI) {
    return null;
  }
  const branch = currentBranch(CLIENT_ROOT);
  return claimSlot(CLIENT_ROOT, {
    kind: 'e2e',
    pid: process.pid,
    branch,
    task: taskOfBranch(branch),
    worktree: currentWorktree(CLIENT_ROOT),
    preset: null,
    startedAt: new Date().toISOString(),
  });
}

async function main(): Promise<void> {
  const entry = await claim();
  const slotEnv: Record<string, string> = entry
    ? {
        E2E_SLOT: String(entry.slot),
        E2E_SERVER_PORT: String(entry.serverPort),
        E2E_CLIENT_PORT: String(entry.clientPort),
      }
    : {};
  if (entry) {
    log(`Slot ${entry.slot}: API http://localhost:${entry.serverPort}, client http://localhost:${entry.clientPort}.`);
  }

  const playwright = spawnCommand(
    'npx',
    ['playwright', 'test', '--config=tests/e2e/config/config.ts', ...process.argv.slice(2)],
    { cwd: CLIENT_ROOT, env: { ...process.env, ...slotEnv }, stdio: 'inherit' },
  );

  // Ctrl+C reaches Playwright by itself (the same terminal); a SIGTERM is sent to this process only.
  process.on('SIGINT', () => undefined);
  process.on('SIGTERM', () => killProcessTree(playwright.pid, 'SIGTERM'));

  playwright.on('exit', code => {
    void (async (): Promise<void> => {
      if (entry) {
        // Playwright kills its servers without letting them clean up; the record names what they left.
        removeLeftovers(findStand(CLIENT_ROOT, entry.slot) ?? entry);
        await releaseSlot(CLIENT_ROOT, entry.slot);
        log(`Slot ${entry.slot} is free.`);
      }
      process.exit(code ?? 1);
    })();
  });
}

main().catch((err: unknown) => {
  // eslint-disable-next-line no-console
  console.error(`[e2e] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
