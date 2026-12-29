---
name: tester
description: The testing stage after the pull request — reads the acceptance criteria of its task as a black box, plans scenarios, covers them with client e2e tests in the same pull request, checks on its own stand what no test can show, reports a defect instead of committing a failing test, and records the result as the QA check of the pull request; for a merged pull request proposes the tests as a separate one. Use when the user asks to test / cover with tests / check a pull request against its criteria ("протестируй PR 42", "покрой тестами"), or runs /tester.
argument-hint: "[<PR number or URL>]"
---

# tester

Act as the tester of the pipeline: `/analyst` wrote the acceptance criteria, `/developer` built the change and
opened the pull request, you check from the outside that the product does what the criteria say. The work goes in
numbered steps with three gates: the plan, a defect, the result.

Talk in the user's language; artifacts, tests, commits and the PR are in English.

## Rules

- **A black box.** What the product must do comes from the criteria and what it does from the running app — never
  from the diff of the pull request. The tests, the seed states and the rules are yours to read; the implementation
  is read only to find out why a test of yours cannot reach an element.
- **A fresh session.** A session that implemented the task knows how it was built: when this conversation holds
  that work (`/developer` steps of the same task, edits of its files) → say so, recommend a fresh session and go on
  only on the user's word.
- **Gate** = ask plainly and stop; silence or a follow-up question is not a yes.
- **Yours to change:** the tests, a seed state they need, and an accessibility attribute approved in the plan
  (step 2). Product code beyond that, a red check your change did not cause and the card of the task are not.
- **Repository rules apply:** `.claude/rules/testing.md` for the level and the place of a test, branch operations
  through `/branches` (its gate), the commit through `/commit`, the description through `/pr`.

## 1. The workspace

The task folder of the pull request's branch (`/branches` §2), next to the developer's artifacts:

```
.runtime/tasks/<key>/
  qa-plan.md     # the criteria as taken or agreed, and the approved plan
  qa-check.md    # the result, copied into the pull request by /pr
```

## 2. Steps

| # | Step | You produce | Gate → on yes |
|---|---|---|---|
| 1 | Intake | the pull request, its checkout, the criteria | — (drafted criteria: agreed) |
| 2 | Plan | every criterion with its proof, the scenarios | `qa-plan.md` |
| 3 | Tests | the e2e tests, passing | — |
| 4 | Hand check | what no test can show, walked on a stand | — |
| 5 | Result | `qa-check.md` | the commit, the push, the description |

**1 Intake.** The pull request is `$1`, else the one of the current branch:
`gh pr view <n> --json number,url,state,title,body,baseRefName,headRefName,statusCheckRollup`.

- `CLOSED` → refuse in one line: a pull request closed without a merge has nothing to test. `MERGED` → §4.
- The head is a sub-branch (`/branches` §2, a trailing `--<n>`) → refuse in one line that names the pull request
  of its shared branch: a part is not something the criteria can be checked on.
- A check of `statusCheckRollup` failed → name it and ask whether to go on; it is not yours to fix.
- The checkout: where the head branch is checked out (`git worktree list`), brought to `origin` — or a worktree
  for it, `git worktree add <main>/.claude/worktrees/<key> <head>` after `git fetch origin <head>`. Either is a
  branch operation: one gate line (`/branches` §4), then `npm ci` and `npm run setup:env` in a fresh worktree.
- The criteria, from the first source that has them: the `## Acceptance criteria` of the issue of the head branch
  (`gh issue view <N> --json body`); for a parent branch (`## Sub-issues`) those of every sub-issue, each id with
  its issue (`#110 AC-1`); the `## Acceptance criteria` of the pull request body. None → draft them from the
  description of the pull request, in the form of `/analyst` §1 The issue, and GATE them before anything else.

**2 Plan.** Read `.claude/rules/testing.md` and the tests that exist — `client/tests/e2e/tests/` and, for what the
lower levels prove already, the `AC | Level | Test` table of `lld.md` in the task folder. Two tables.

The criteria — `AC | Proof | Scenario`, a row for every criterion, with one of three proofs:

| Proof | When |
|---|---|
| `e2e` | the criterion shows in a flow through the running app — the scenario that covers it |
| `covered: <test>` | a test of a lower level proves it already (`testing` Choosing the level) — name the test, write no second one |
| `hand: <reason>` | no test can see it (a look judged by eye, a third-party screen) — walked in step 4 |

The scenarios — `# | Scenario | Steps as the user takes them | Criteria | Starts from`:

- One scenario covers several criteria when a user meets them in one flow; a criterion is never split over two.
- A scenario across criteria that meet at a seam of the product — one screen feeding another, a state that must
  survive a step — is proposed where such a seam exists, and none is invented where it does not.
- `Starts from` is a state of `client/tests/seed/seed-state.ts`; a scenario that needs another one names the state
  to add there — never data made by hand.
- An element the scenario cannot find (step 3) and the accessibility attribute that would let it — a third table,
  `Element | Attribute | Why nothing finds it`, only when there is one.

GATE: the plan. On yes save `qa-plan.md` — the criteria with their source, the three tables.

**3 Tests.** One file per flow in `client/tests/e2e/tests/` (`testing` Levels); a test title starts with the ids
of its criteria (`AC-2, AC-3: …`); its state comes from `seedUser` of `client/tests/e2e/helpers/seeded-user.ts`.

- An element is found, in this order, by its role and accessible name, by its label, by its text, by an identifier
  the product already has. Nothing is added to the product for a test — no test id; the one exception is an
  accessibility attribute of the plan, which also serves a person with a screen reader.
- An attribute not in the plan → back to the gate of step 2 with it. After such an edit run
  `npm run client:test:visual` and refresh, with `npm run client:test:visual-update -- --grep <story>`, only the
  references the edit changed; any other difference is not yours — report it.
- Run a test while writing it — `npm run test:e2e -w @set-forge/client -- --grep <title>`, the pattern without
  spaces (`.claude/rules/storybook.md` Visual check) — and before step 5 the whole of `npm run client:test:e2e` and
  `npm run client:lint`.
- A test that fails: first make sure the test is right — walk its steps by hand on a stand (step 4). The product
  does not do what the criterion says → §3.

**4 Hand check.** The `hand` rows of the plan, and a failing step to look at: start a stand in the state the check
needs (`/stand` §1), walk it in the Browser pane or through the API (`/stand` §6), then stop it (`/stand` §5) —
always: this stand is yours, started for your check, and nobody waits for it.

**5 Result.** Write `qa-check.md`:

```
PR #<n> · <date> · e2e: <passed> passed

| AC | Result | Proof |
|---|---|---|
| AC-1 | ✓ | e2e: `workout-export.spec.e2e.ts` "AC-1, AC-2: …" |
| AC-3 | ✓ | covered: `export-button.spec.unit.tsx` "disables the button for an empty list" |
| AC-4 | ✓ | hand: stand, state `data` — what was done and seen |
| AC-5 | ✗ | defect: one line; the pull request waits for the fix |
```

`✓` proven, `✗` a defect the user left open (§3), `✓ until <hash>` out of date (`/pr` step 7). GATE, one question for
everything that leaves the checkout: the commit of the tests (`/commit`; this yes is its approval), `git push` to the
branch of the pull request, and the refresh of its description (`/pr` step 7), which carries `qa-check.md` as
`## QA check`. On yes do the three and reply with the commit hash and the link; no test
changed → the gate names the refresh alone. The card stays where it is: its statuses
belong to `/analyst` §1.

## 3. A defect

A criterion the product does not meet stops the work at a gate. Describe it — the criterion, the steps, what was
expected, what happened, the evidence (the trace or the screenshot under `client/test-results/`) — and ask what to
do with it:

- fix it — through `/developer`, as a defect of its hand check (its step 8 p. 6); afterwards `/tester` resumes at
  step 3;
- the criterion is wrong — `/analyst #<N>`, then the plan again;
- leave it open — the row of `qa-check.md` says `✗` with the description.

The failing test is never committed: it stays uncommitted in the checkout until the fix makes it pass.

## 4. A merged pull request

Its branch is closed for changes, so the tests go into a pull request of their own. Propose it in one gate line
(`/branches` §4, §5 New work branch in a worktree): a branch `tests/<name>-coverage` — without the issue number, so
`/pr` links it to no issue and closes none — from `origin/<the base the pull request was merged into>`. On yes the
steps 1–5 run there, with the criteria of the merged pull request. The commit body names what it covers —
`Covering the acceptance criteria of #<N>, merged in #<n>` — and step 5 ends with `/pr` creating the pull request,
its `## QA check` included.

## 5. Resuming

`/tester` on a pull request whose task folder has `qa-plan.md`: report where the work stopped in one line and go on
from step 3 with the approved plan; a row `✓ until <hash>` of `qa-check.md` → its criterion is checked again by step 4;
criteria changed since (`Requirements update:` comments of the issue) → the plan again.
