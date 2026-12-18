/**
 * A record of the slot registry and how it reads to a person. Kept free of imports, so the unit specs load it
 * without the registry's file system and Docker.
 */

/** Who holds a slot: a stand kept up for a hand check, or one run of the e2e suite. */
export type SlotKind = 'stand' | 'e2e';

export type StandEntry = {
  slot: number;
  kind: SlotKind;
  serverPort: number;
  clientPort: number;
  /** The process that holds the slot; a dead pid marks an abandoned entry. */
  pid: number;
  branch: string;
  /** The issue number of a task branch (`/branches` §2), or null. */
  task: string | null;
  worktree: string;
  /** The preset of a stand; an e2e run has none. */
  preset: string | null;
  /** Its MySQL and Redis containers, once started — removed with the entry when the holder was killed. */
  containerIds: string[];
  startedAt: string;
};

export function describeEntry(entry: StandEntry, running: boolean): string {
  const pid = running ? `pid ${entry.pid}` : `pid ${entry.pid} (gone, leftovers to remove)`;
  const what = entry.kind === 'e2e' ? 'e2e run' : `stand · preset "${entry.preset}"`;
  return `slot ${entry.slot} · ${what} · client http://localhost:${entry.clientPort} · API http://localhost:${entry.serverPort} · ${entry.branch} · ${entry.worktree} · ${pid}`;
}

/** Why no slot could be claimed: every holder by name, and the slots whose ports something else listens on. */
export function busySlotsMessage(holders: StandEntry[], foreignSlots: number[]): string {
  const lines = holders.map(entry => `  ${describeEntry(entry, true)}`);
  for (const slot of foreignSlots) {
    lines.push(`  slot ${slot} · its ports are held by a process outside the registry`);
  }
  return [
    'Every slot is busy:',
    ...lines,
    'Stop a stand with `npm run client:stand:stop -- --slot=<k>`, or wait for an e2e run to end.',
  ].join('\n');
}
