import { busySlotsMessage, describeEntry, type StandEntry } from '../stand-entry';

const STAND: StandEntry = {
  slot: 0,
  kind: 'stand',
  serverPort: 5300,
  clientPort: 5400,
  pid: 111,
  branch: 'feature/12-workout-export',
  task: '12',
  worktree: '/repo/.claude/worktrees/12',
  preset: 'data',
  containerIds: [],
  startedAt: '2026-01-01T00:00:00.000Z',
};

const E2E_RUN: StandEntry = {
  ...STAND,
  slot: 1,
  kind: 'e2e',
  serverPort: 5301,
  clientPort: 5401,
  pid: 222,
  preset: null,
};

describe('describeEntry', () => {
  it('names a stand by its preset and an e2e run as a run', () => {
    expect(describeEntry(STAND, true)).toContain('slot 0 · stand · preset "data"');
    expect(describeEntry(E2E_RUN, true)).toContain('slot 1 · e2e run · client http://localhost:5401');
  });

  it('marks a holder that is gone', () => {
    expect(describeEntry(STAND, false)).toContain('pid 111 (gone, leftovers to remove)');
  });
});

describe('busySlotsMessage', () => {
  it('names every holder with its branch and checkout, and the slots taken from outside', () => {
    const message = busySlotsMessage([STAND, E2E_RUN], [2]);

    expect(message).toContain('slot 0 · stand');
    expect(message).toContain('feature/12-workout-export · /repo/.claude/worktrees/12 · pid 111');
    expect(message).toContain('slot 1 · e2e run');
    expect(message).toContain('slot 2 · its ports are held by a process outside the registry');
  });
});
