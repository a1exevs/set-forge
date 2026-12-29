---
name: pr
description: Create a GitHub Pull Request for the current branch (into develop, the parent branch of a sub-issue or the shared branch of a part) with the repository's title, description and label conventions, linked to its task (issue) with the acceptance criteria as checkboxes, the developer's check, the QA check and the code review — or refresh the description of the branch's open PR from the task folder. Use when the user asks to open / create / refresh a PR or runs /pr.
---

# pr

Act as a Git Automation Agent. Your goal is to create a GitHub Pull Request following these strict rules:

1. BRANCH & ENVIRONMENT CHECK
The branch rules live in `.claude/skills/branches/SKILL.md` (`/branches`); follow it, including its gate.
Every command runs in the task's checkout (branches §2); its branch is the current branch.
Identify the current branch and its base (branches §3).
Safety Lock: If the current branch is protected (branches §1), STOP and warn the user that PRs cannot be created from
it — promotion PRs belong to `/release`.
Prefix Check: Ensure the branch name is `<type>/<name>` with a work type from branches §2.
If it is not, STOP and propose a rename; renaming (and pushing the renamed branch) waits for the user's yes
(branches §4).
If the branch is not on `origin` yet, its first push (branches §5) is part of the confirmation in step 6.
Task Check: a branch of a task carries the issue number (branches §2: `feature/12-workout-export--2` → `12`). Read it
with `gh issue view <N> --json state,title,url,body`; a missing or closed issue → STOP and ask. The task model lives
in `.claude/skills/analyst/SKILL.md` §1 (`/analyst`). Not a sub-branch → the issue's place, from its body
(`/analyst` §1 The issue): `## Parent` #P → a sub-issue PR; `## Sub-issues` → the PR of a parent branch, its
sub-issues listed there (step 3). A sub-branch is a part, whatever its issue is.
Open PR Check, last: `gh pr view --json number,state` — the branch already has an open PR → this is a refresh, go
to step 7; never a second PR.

2. COMMIT ANALYSIS
Analyze the commits and the diff of the current branch since its fork point with `origin/<base>` (step 1, branches §3).
Case A (1 commit):
Inform the user: "I found 1 commit. I will use its message for the PR."
Use that commit's title and body for the PR.
Case B (Multiple commits):
Analyze all commit messages in the current branch.
Generate a Summarized Title and Structured Description.
Title Format: <prefix> <Summary> — the title prefix of branches §2.
Description: 2-3 sentences explaining the overall impact and a bullet-point list of key changes.

3. TASK
Only for a branch of a task (step 1); without one, skip this step.
The description starts with one line that links the task, by the base:
- base `develop` (a task branch or its shared branch): `Closes #<N>` — the PR is linked to the issue, and merging it
  closes the issue and moves the card to Done;
- base `develop`, a parent branch: `Closes #<P>, closes #<a>, closes #<b>, …` — the parent and every sub-issue,
  the keyword repeated for each (GitHub closes only the number right after a keyword);
- base a parent branch (a sub-issue): `Part of #<P> · requirements: #<N>` — a closing keyword does nothing in a PR
  into a branch other than the default `develop`; the PR shows in the issue's Development through its branch, linked
  at creation (`/branches` §5 New sub-issue branch);
- base a shared branch (a sub-branch): `Part of #<N>` — a plain reference.

The PR of a parent branch lists its sub-issue PRs after the key changes, instead of acceptance criteria:
```
## Sub-issues

- #110 Language choice … — #131 merged
- #111 Server errors identified by code — #<n> open
```
`gh pr list --base <parent branch> --state all --json number,state,headRefName,title`, matched to the sub-issues by
the number in the branch name. A sub-issue without a merged PR (none yet, or its PR still open) → say so when
presenting: merging the parent now would close it unfinished.

Any other PR of a task into `develop`, and a sub-issue PR, carries the issue's acceptance criteria after the key
changes and before `## Code review`. Copy every `- **AC-<n>** …` line of the issue's `## Acceptance criteria` section
(`/analyst` §1 The issue) verbatim as an unticked checkbox:
```
## Acceptance criteria

From #<N> — ticked by the user on acceptance.

- [ ] **AC-1** Given … When … Then …
- [ ] **AC-2** …
```
The issue has no such section (filed by hand) → the section says `_Issue #<N> has no acceptance criteria._`; tell the
user when presenting the description. Never tick a box: acceptance is the user's. A PR of a sub-branch and the PR
of a parent branch have no such section.

Then the developer's own check, before `## Code review` (after the acceptance criteria, or after the key changes
when there are none): `/developer` keeps it in `stand-check.md` of the branch's task folder (branches §2). The file
exists → copy it under `## Developer check` verbatim, its `## Hand check` section included when present — static
tables, so they neither look like the user's acceptance nor count in the checkbox progress. No file →
`_No stand check was recorded._` (any branch, a sub-branch included).

Then the tester's check, right after it: `/tester` keeps it in `qa-check.md` of the same folder. The file exists →
copy it under `## QA check` verbatim, a static table like the developer's; no file → no section (any branch).

4. CODE REVIEW LOG
`/code-review` keeps its findings in `code-review.md` of the branch's task folder (branches §2), in the format of
`.claude/skills/code-review/SKILL.md`. Read that file (never modify it) and end the PR description with a
`## Code review` section:

Case A (the file exists):
```
## Code review

Rounds: <N> · last: <date> · scope: <scope> · last verdict: <verdict from the last `## Rounds` entry>
Open: 🔴 <count> 🟠 <count> 🟡 <count> · fixed: <count> · wontfix: <count>

<the findings table copied verbatim, every row and every column including Status>
```
Case B (no file): the PR must say so explicitly:
```
## Code review

_No /code-review run was recorded for this branch._
```
Report the same fact to the user when presenting the description: open blockers in the log are worth mentioning
before the PR is created, but the decision is theirs.

5. METADATA & LABELS
Prepare the PR with the following:
Reviewer: Set me (the current authenticated user) as a reviewer/assignee.
Labels: Add the label of the branch type (branches §2: `feature/login` → `feature`).

6. CONFIRMATION & EXECUTION
Present the final Base, Title, Description, Labels and the task (number, title, link) to the user, and name what
the yes covers: the push (when the branch is not on `origin`, or `origin` is behind it), `gh pr create`, and the
move of the card (below). Ask: "Ready to create the Pull Request with these details?"
The CI runs only on PRs into `develop`, `testing` and `main` (`.github/workflows/`), so a big feature never waits
for it part by part. A base other than those (a parent or a shared branch) → before the push, run the steps of
`project-build.yml` and `project-test.yml` locally; a red one → STOP and report it, the PR waits for the fix.
The e2e suites and the visual check run on the PR of that branch into `develop`.
Upon approval, push the branch if needed and use `gh pr create --base <base>` to submit it.
Called by `/developer` in its autonomous PR horizon (developer step 8): the yes was given at its LLD gate and
named the push and this PR — skip the question, push and create.
Then the card, by `/analyst` §1 Statuses: a PR of a task into `develop`, or a sub-issue PR into its parent branch →
read the task's status (`/analyst` §1 Setting a field) and, unless it is In review already, set it; the PR of a
parent branch → the parent's card only.

7. REFRESH
Reached from step 1 when the branch already has an open PR (`gh pr view --json number,body`): with every push to the
branch (branches §5), from `/developer` after a check done again (its step 8 p. 2), from `/tester` with its result (its
step 5), or when the user runs `/pr` on the same branch.

First mark the checks that went out of date — a later commit changes what they prove: a `✓` row of `stand-check.md`,
or a `hand:` row of `qa-check.md` (the tests prove the others on every run). The Result in the file becomes
`✓ until <hash>`, the last commit it holds for. Name such criteria and propose to check them again, by `/developer`
(its step 8 p. 2) or `/tester`. The user has ticked the acceptance box of such a criterion → ask whether to untick it.

Then rebuild the description by steps 2–4 from the current state — the commits, `stand-check.md` (its `## Hand check`
included), `qa-check.md`, `code-review.md` and, for a parent branch, its sub-issue PRs — and keep the acceptance boxes
exactly as ticked, but for those the user agreed to untick. Show the diff of the description in one line and apply it
with `gh pr edit <n> --body-file <file>` after the user's yes; a yes that already named the refresh covers it: the one
to the push (branches §5), `/developer`'s step 6 for its autonomous PR horizon, `/tester`'s last gate.
