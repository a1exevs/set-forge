/**
 * The API half of a full-stack run, shared by the Playwright e2e (`start-api-stack.ts`) and the verification stand
 * (`tests/stand/start-stand.ts`): ephemeral MySQL and Redis (Testcontainers) → migrate/seed → Nest on a given port.
 */
import { MySqlContainer } from '@testcontainers/mysql';
import { RedisContainer } from '@testcontainers/redis';
import {
  type ChildProcess,
  execSync,
  type ExecSyncOptionsWithStringEncoding,
  spawn,
  type SpawnOptions,
} from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { connect, createServer } from 'node:net';
import { join, resolve as resolvePath } from 'node:path';

import { parseLsofPids, parseNetstatListeners } from './listening-pids.ts';

export const CLIENT_ROOT = resolvePath(import.meta.dirname, '../../..');
export const SERVER_ROOT = resolvePath(CLIENT_ROOT, '..', 'server');

const E2E_ENV_PATH = join(SERVER_ROOT, '.e2e.env');
const E2E_ENV_EXAMPLE_PATH = join(SERVER_ROOT, '.e2e.env.example');

const NEST_SHUTDOWN_TIMEOUT_MS = 15_000;
const IS_WINDOWS = process.platform === 'win32';

export type ApiStack = {
  /** The running Nest — a new process after `restartNest`. */
  readonly nest: ChildProcess;
  /** The MySQL and Redis containers — `docker rm -f <id>` removes them when the stack was killed without `stop()`. */
  containerIds: string[];
  /** Stops Nest, then the containers. Safe to call more than once. */
  stop: () => Promise<void>;
  /**
   * Stops Nest and starts it again on the same database with `env` added — a state the server reaches only by its
   * configuration. Resolves with the new process once it is spawned.
   */
  restartNest: (env: Record<string, string>) => Promise<ChildProcess>;
  /** Runs SQL on the stack's own database — for a state the public API cannot reach. */
  executeSql: (sql: string) => Promise<void>;
};

type StartApiStackOptions = {
  serverPort: number;
  /** The client origin Nest allows in CORS (`CLIENT_URL`). */
  clientOrigin: string;
  log: (message: string) => void;
  /**
   * Called with the container ids as soon as they run, before the migrations and Nest: a caller that records
   * them can remove the containers even when the start is killed halfway.
   */
  onContainers?: (containerIds: string[]) => Promise<void> | void;
};

export function assertDockerAvailable(retryHint: string): void {
  try {
    execSync('docker info', { stdio: 'ignore' });
  } catch {
    throw new Error(`Docker is not running. Testcontainers MySQL and Redis need it. Start Docker and ${retryHint}.`);
  }
}

function listenOnce(port: number, host?: string): Promise<NodeJS.ErrnoException | null> {
  return new Promise(resolve => {
    const server = createServer();
    server.once('error', (err: NodeJS.ErrnoException) => resolve(err));
    server.once('listening', () => {
      server.close(() => resolve(null));
    });
    server.listen(port, host);
  });
}

function answers(port: number, host: string): Promise<boolean> {
  return new Promise(resolve => {
    const socket = connect({ port, host });
    socket.setTimeout(1_000);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => resolve(false));
  });
}

/**
 * Nobody listens on the port. A bind alone is not proof: on Windows `127.0.0.1:<port>` binds even while Nest holds
 * `0.0.0.0` / `[::]`, so the loopback addresses are probed with a connection first, then the port is bound on all
 * addresses the way Nest and Vite bind it.
 */
export async function isPortFree(port: number): Promise<boolean> {
  for (const host of ['127.0.0.1', '::1']) {
    if (await answers(port, host)) {
      return false;
    }
  }
  return (await listenOnce(port)) === null;
}

export async function assertPortFree(port: number, hint: string): Promise<void> {
  if (!(await isPortFree(port))) {
    throw new Error(`Port ${port} is already in use. ${hint}`);
  }
}

/** `spawn` that also finds `npm` / `npx` on Windows, where they are `.cmd` files and need a shell. */
export function spawnCommand(command: string, args: string[], options: SpawnOptions): ChildProcess {
  return spawn(command, args, { ...options, shell: IS_WINDOWS });
}

/** Kill `pid` and its descendants (avoids an orphan Nest or Vite after the parent stops). */
export function killProcessTree(pid: number | undefined, signal: NodeJS.Signals): void {
  if (pid == null) {
    return;
  }

  if (IS_WINDOWS) {
    // Windows has no signals to forward: /T takes the whole tree, /F does not wait for it.
    try {
      execSync(`taskkill /PID ${pid} /T /F`, { stdio: 'ignore' });
    } catch {
      // Already exited.
    }
    return;
  }

  let childPids: number[] = [];
  try {
    childPids = execSync(`pgrep -P ${pid}`, { encoding: 'utf8' })
      .trim()
      .split('\n')
      .map(line => Number(line))
      .filter(Boolean);
  } catch {
    // No children.
  }

  for (const childPid of childPids) {
    killProcessTree(childPid, signal);
  }

  try {
    process.kill(pid, signal);
  } catch {
    // Already exited.
  }
}

/** The pids listening on a TCP port (an orphan Nest or Vite after a kill that missed part of the tree). */
export function listeningPids(port: number): number[] {
  const quiet: ExecSyncOptionsWithStringEncoding = { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] };
  try {
    if (IS_WINDOWS) {
      return parseNetstatListeners(execSync('netstat -ano', quiet), port);
    }
    return parseLsofPids(execSync(`lsof -t -iTCP:${port} -sTCP:LISTEN`, quiet));
  } catch {
    // lsof exits with 1 when nothing listens; a missing tool leaves the port to its owner.
    return [];
  }
}

/** Kills whatever still listens on the ports, with its descendants. Returns the pids it killed. */
export function killListeners(ports: number[]): number[] {
  const pids = [...new Set(ports.flatMap(port => listeningPids(port)))];
  for (const pid of pids) {
    killProcessTree(pid, 'SIGKILL');
    // The listener itself once more, straight from Node (TerminateProcess on Windows): the shells and npm above it
    // exit when it is gone, so the port is freed even where `taskkill` misses it.
    try {
      process.kill(pid, 'SIGKILL');
    } catch {
      // Already gone.
    }
  }
  return pids;
}

export function waitForChildExit(child: ChildProcess, timeoutMs: number): Promise<number> {
  return new Promise(resolve => {
    if (child.exitCode !== null || child.signalCode !== null) {
      resolve(child.exitCode ?? 0);
      return;
    }

    const onExit = (code: number | null): void => {
      clearTimeout(timer);
      resolve(code ?? 0);
    };

    const timer = setTimeout(() => {
      child.off('exit', onExit);
      if (child.pid != null) {
        killProcessTree(child.pid, 'SIGKILL');
      }
      resolve(child.exitCode ?? 1);
    }, timeoutMs);

    child.once('exit', onExit);
  });
}

function ensureE2eEnvFile(): void {
  if (!existsSync(E2E_ENV_PATH)) {
    copyFileSync(E2E_ENV_EXAMPLE_PATH, E2E_ENV_PATH);
  }
}

/**
 * A tsconfig that builds the API into `server/.stack/<port>/dist` instead of `server/dist`. `nest start` empties its
 * output first, so a shared `dist` would let one stack wipe the build of another — or of a running
 * `server:start:dev` in the same checkout.
 */
function writeBuildConfig(serverPort: number): { buildDir: string; tsconfigPath: string } {
  const buildDir = join(SERVER_ROOT, '.stack', String(serverPort));
  mkdirSync(buildDir, { recursive: true });
  const tsconfig = {
    extends: '../../tsconfig.build.json',
    compilerOptions: { outDir: './dist', incremental: false },
    // Without it the defaults would look for sources next to this file.
    include: ['../../src/**/*'],
  };
  writeFileSync(join(buildDir, 'tsconfig.json'), `${JSON.stringify(tsconfig, null, 2)}\n`);
  return { buildDir, tsconfigPath: `.stack/${serverPort}/tsconfig.json` };
}

export async function startApiStack({
  serverPort,
  clientOrigin,
  log,
  onContainers,
}: StartApiStackOptions): Promise<ApiStack> {
  ensureE2eEnvFile();
  const { buildDir, tsconfigPath } = writeBuildConfig(serverPort);

  log('Starting MySQL 8.4 and Redis 7 via Testcontainers…');
  const [container, redis] = await Promise.all([
    new MySqlContainer('mysql:8.4').start(),
    new RedisContainer('redis:7-alpine').start(),
  ]);
  const containerIds = [container.getId(), redis.getId()];
  await onContainers?.(containerIds);

  const containerEnv = {
    NODE_ENV: 'e2e',
    MYSQL_HOST: container.getHost(),
    MYSQL_PORT: String(container.getPort()),
    MYSQL_USER: container.getUsername(),
    MYSQL_PASSWORD: container.getUserPassword(),
    MYSQL_DB: container.getDatabase(),
    REDIS_HOST: redis.getHost(),
    REDIS_PORT: String(redis.getPort()),
    // The suites sign in far more often than a person; the stand preset `rate-limit` sets the real value.
    SIGN_IN_ATTEMPTS_PER_MINUTE: '1000',
    // Requests may act from another address through X-Forwarded-For, as the production proxies pass it on.
    TRUST_PROXY_HOPS: '1',
  };

  log('Migrating and seeding the database…');
  execSync('npx sequelize-cli db:migrate --env e2e', {
    cwd: SERVER_ROOT,
    env: { ...process.env, ...containerEnv },
    stdio: 'inherit',
  });
  execSync('npx sequelize-cli db:seed:all --env e2e', {
    cwd: SERVER_ROOT,
    env: { ...process.env, ...containerEnv },
    stdio: 'inherit',
  });

  const spawnNest = (env: Record<string, string>): ChildProcess =>
    spawnCommand('npx', ['nest', 'start', '--path', tsconfigPath], {
      cwd: SERVER_ROOT,
      env: {
        ...process.env,
        ...containerEnv,
        PORT: String(serverPort),
        CLIENT_URL: clientOrigin,
        ...env,
      },
      stdio: 'inherit',
    });

  log(`Starting Nest on port ${serverPort}…`);
  let nest = spawnNest({});

  const stopNest = async (): Promise<void> => {
    if (nest.exitCode === null && nest.signalCode === null && nest.pid != null) {
      killProcessTree(nest.pid, 'SIGTERM');
      await waitForChildExit(nest, NEST_SHUTDOWN_TIMEOUT_MS);
    }
  };

  let stopped = false;
  const stop = async (): Promise<void> => {
    if (stopped) {
      return;
    }
    stopped = true;

    await stopNest();

    for (const started of [container, redis]) {
      try {
        await started.stop();
      } catch {
        // Container may already be gone (Ryuk or prior stop).
      }
    }

    rmSync(buildDir, { recursive: true, force: true });
  };

  const restartNest = async (env: Record<string, string>): Promise<ChildProcess> => {
    await stopNest();
    log(`Restarting Nest on port ${serverPort} with ${Object.keys(env).join(', ')}…`);
    nest = spawnNest(env);
    return nest;
  };

  const executeSql = async (sql: string): Promise<void> => {
    await container.executeQuery(sql, [`--database=${container.getDatabase()}`]);
  };

  return {
    get nest(): ChildProcess {
      return nest;
    },
    containerIds,
    stop,
    restartNest,
    executeSql,
  };
}
