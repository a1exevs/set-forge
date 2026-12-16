# Release v0.9.1
## What's Changed
* [Common] RELEASE-NOTES.md update v0.9.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/188
* [Bugfix] Fixing the date of the client snapshot tests by @a1exevs in https://github.com/a1exevs/set-forge/pull/191
* [Common] Version increase v0.9.1 by @a1exevs in https://github.com/a1exevs/set-forge/pull/192
* [Testing] Release v0.9.1 by @a1exevs in https://github.com/a1exevs/set-forge/pull/193
* [Bugfix] Fitting page heights to the visible screen on phones by @a1exevs in https://github.com/a1exevs/set-forge/pull/190
* [Testing] Release v0.9.1 by @a1exevs in https://github.com/a1exevs/set-forge/pull/195
* Release v0.9.1 by @a1exevs in https://github.com/a1exevs/set-forge/pull/194


**Full Changelog**: https://github.com/a1exevs/set-forge/compare/v0.9.0...v0.9.1

# Release v0.9.0
## What's Changed
* [Common] RELEASE-NOTES.md update v0.8.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/168
* [Bugfix] Keeping overlapping e2e requests from being reset by the test server by @a1exevs in https://github.com/a1exevs/set-forge/pull/169
* [170][Improvement] Reordering exercises in the workout list form by @a1exevs in https://github.com/a1exevs/set-forge/pull/171
* [Storybook] Exempting viewport stories from the JSDoc rule by @a1exevs in https://github.com/a1exevs/set-forge/pull/183
* [172][Feature] Year recap at the forge by @a1exevs in https://github.com/a1exevs/set-forge/pull/184
* [Common] Version increase v0.9.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/185
* [Testing] Release v0.9.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/186
* Release v0.9.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/187


**Full Changelog**: https://github.com/a1exevs/set-forge/compare/v0.8.0...v0.9.0

# Release v0.8.0
## Upgrade notes
- **First update with `prod:update`**: v0.7.0 has no `prod:update` — run `git fetch --tags && git checkout v0.8.0` once, then `npm run prod:update -- v0.8.0`.
- **New settings in `server/.production.env`**: `REDIS_HOST=redis`, `REDIS_PORT=6379`, `SIGN_IN_LIMIT_SECRET_KEY` (`openssl rand -hex 32`). `TERMS_VERSION` / `PRIVACY_VERSION` are no longer read and may be deleted. A new `redis` container joins the stack.
- **Rollback to v0.7.0 is not a plain `prod:update`**: the three migrations of this release (opaque refresh tokens, drop sessions, trusted devices) predate the migration rule. Either run `npm run prod:db:migrate:undo` three times while v0.8.0 still runs and then update to v0.7.0, or restore the `before-v0.8.0` backup.
- **Signing in again**: refresh tokens become opaque, so existing sessions end and every user signs in once more.

## What's Changed
* [Common] RELEASE-NOTES.md update v0.7.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/126
* [121][Improvement] Showing the progress of action buttons and timing the loading skeletons by @a1exevs in https://github.com/a1exevs/set-forge/pull/128
* [116][Refactoring] Sharing one single-flight helper for the token refresh and the session bootstrap by @a1exevs in https://github.com/a1exevs/set-forge/pull/129
* [122][Refactoring] Rendering the screen states in the presentation layer by @a1exevs in https://github.com/a1exevs/set-forge/pull/130
* [Common] Supporting parent issues with sub-issues in the workflow skills and CI by @a1exevs in https://github.com/a1exevs/set-forge/pull/132
* [Common] Linking sub-issue branches to their issues by @a1exevs in https://github.com/a1exevs/set-forge/pull/133
* [Common] Keeping the session in the main checkout and working in the task's checkout by @a1exevs in https://github.com/a1exevs/set-forge/pull/134
* [Common] Adding the diff horizon to the autonomous mode of /developer by @a1exevs in https://github.com/a1exevs/set-forge/pull/136
* [109][Feature] Adding the multi-language interface (English and Russian) by @a1exevs in https://github.com/a1exevs/set-forge/pull/144
* [117][Common] Keeping comments short, pointing at their rule and within their layer by @a1exevs in https://github.com/a1exevs/set-forge/pull/145
* [115][Improvement] Answering the sign-in flow with status codes that match their meaning by @a1exevs in https://github.com/a1exevs/set-forge/pull/146
* [127][Bugfix] Keeping the user signed in when account deletion fails by @a1exevs in https://github.com/a1exevs/set-forge/pull/148
* [Bugfix] Ending refresh tokens at their stated lifetime by @a1exevs in https://github.com/a1exevs/set-forge/pull/149
* [Improvement] Making refresh tokens opaque and keeping the other devices signed in by @a1exevs in https://github.com/a1exevs/set-forge/pull/150
* [Bugfix] Keeping the auth rules when requests overlap by @a1exevs in https://github.com/a1exevs/set-forge/pull/152
* [147][Improvement] Limiting sign-in guessing whatever cookies the client sends by @a1exevs in https://github.com/a1exevs/set-forge/pull/160
* [151][Common] Updating production with one command, a database backup and safe migrations by @a1exevs in https://github.com/a1exevs/set-forge/pull/154
* [161][Bugfix] Building and running the production images again by @a1exevs in https://github.com/a1exevs/set-forge/pull/162
* [163][Improvement] Releasing the legal document versions together with their text by @a1exevs in https://github.com/a1exevs/set-forge/pull/164
* [Common] Version increase v0.8.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/165
* [Testing] Release v0.8.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/166
* Release v0.8.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/167


**Full Changelog**: https://github.com/a1exevs/set-forge/compare/v0.7.0...v0.8.0

# Release v0.7.0
## What's Changed
* [Common] RELEASE-NOTES.md update v0.6.2 by @a1exevs in https://github.com/a1exevs/set-forge/pull/89
* [Bugfix] Preventing workout card menu click from opening workout mode by @a1exevs in https://github.com/a1exevs/set-forge/pull/92
* [Common] Aligning server ESLint with client flat-config linter by @a1exevs in https://github.com/a1exevs/set-forge/pull/91
* [Feature] Adding shared toaster for mutation feedback by @a1exevs in https://github.com/a1exevs/set-forge/pull/94
* [Common][Bugfix][Refactoring][Documentation][Storybook][Tests] Codebase guardrails: FSD, Claude Code rules and skills, domain docs and checked stories by @a1exevs in https://github.com/a1exevs/set-forge/pull/95
* [Common] Adding branches skill with the branch model and an approval gate by @a1exevs in https://github.com/a1exevs/set-forge/pull/99
* [Common] Rewriting repository scripts in TypeScript run natively by Node by @a1exevs in https://github.com/a1exevs/set-forge/pull/100
* [Common] Importing Node built-ins by name through node: and linting the repository root by @a1exevs in https://github.com/a1exevs/set-forge/pull/101
* [Common] Adding analyst skill and task flow through GitHub Project by @a1exevs in https://github.com/a1exevs/set-forge/pull/102
* [Common] Adding developer skill with gated steps from issue to reviewed commit by @a1exevs in https://github.com/a1exevs/set-forge/pull/104
* [103][Improvement] Adding password confirmation on registration by @a1exevs in https://github.com/a1exevs/set-forge/pull/105
* [Common] Adding verification stand and parallel worktree flow to developer skill by @a1exevs in https://github.com/a1exevs/set-forge/pull/106
* [107][Bugfix] Verifying the session once per app open, never on navigation or link hover by @a1exevs in https://github.com/a1exevs/set-forge/pull/113
* [Common] Keeping the stand up for the user's hand check and adding the PR horizon to the autonomous mode by @a1exevs in https://github.com/a1exevs/set-forge/pull/119
* [Common] Fixing the review findings of the stand hand check and PR horizon by @a1exevs in https://github.com/a1exevs/set-forge/pull/120
* [Bugfix] Stopping the whole verification stand on Windows by @a1exevs in https://github.com/a1exevs/set-forge/pull/118
* [108][Improvement] Adding skeleton placeholders while a screen loads its data by @a1exevs in https://github.com/a1exevs/set-forge/pull/114
* [Common] Version increase v0.7.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/123
* [Testing] Release v0.7.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/124
* Release v0.7.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/125

**Full Changelog**: https://github.com/a1exevs/set-forge/compare/v0.6.2...v0.7.0

# Release v0.6.2
## What's Changed
* [Common] RELEASE-NOTES.md update v0.6.1 by @a1exevs in https://github.com/a1exevs/set-forge/pull/81
* [Feature] Adding PasswordField with show/hide toggle by @a1exevs in https://github.com/a1exevs/set-forge/pull/83
* [Feature] Showing exercise cards in workout preview by @a1exevs in https://github.com/a1exevs/set-forge/pull/82
* [Bugfix] Invalidating history cache after auto-completed workout by @a1exevs in https://github.com/a1exevs/set-forge/pull/85
* [Common] Adding full-stack Playwright e2e harness by @a1exevs in https://github.com/a1exevs/set-forge/pull/84
* [Common] Update non-major by @renovate[bot] in https://github.com/a1exevs/set-forge/pull/25
* [Common] Version increase v0.6.2 by @a1exevs in https://github.com/a1exevs/set-forge/pull/86
* [Testing] Release v0.6.2 by @a1exevs in https://github.com/a1exevs/set-forge/pull/87
* Release v0.6.2 by @a1exevs in https://github.com/a1exevs/set-forge/pull/88

**Full Changelog**: https://github.com/a1exevs/set-forge/compare/v0.6.1...v0.6.2

# Release v0.6.1
## What's Changed
* [Common] Adding Cursor /release command and restoring release steps by @a1exevs in https://github.com/a1exevs/set-forge/pull/75
* [Common] Version increase v0.6.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/71
* [Common] RELEASE-NOTES.md update v0.6.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/74
* [Bugfix] Stabilizing workout session progress updates by @a1exevs in https://github.com/a1exevs/set-forge/pull/76
* [Bugfix] Clearing query cache on logout and session loss by @a1exevs in https://github.com/a1exevs/set-forge/pull/77
* [Common] Version increase v0.6.1 by @a1exevs in https://github.com/a1exevs/set-forge/pull/78
* [Testing] Release v0.6.1 by @a1exevs in https://github.com/a1exevs/set-forge/pull/79
* Release v0.6.1 by @a1exevs in https://github.com/a1exevs/set-forge/pull/80

**Full Changelog**: https://github.com/a1exevs/set-forge/compare/v0.6.0...v0.6.1

# Release v0.6.0
## What's Changed
* [Common] RELEASE-NOTES.md update v0.5.2 by @a1exevs in https://github.com/a1exevs/set-forge/pull/69
* [Feature] Privacy policy and Terms of Use by @a1exevs in https://github.com/a1exevs/set-forge/pull/70

**Full Changelog**: https://github.com/a1exevs/set-forge/compare/v0.5.2...v0.6.0

# Release v0.5.2
## What's Changed
* [Common] RELEASE-NOTES.md update v0.5.1 by @a1exevs in https://github.com/a1exevs/set-forge/pull/63
* [Bugfix] Allowing cross-origin embed for public static assets by @a1exevs in https://github.com/a1exevs/set-forge/pull/64
* [Common] Fixing update-version.sh merge failures by @a1exevs in https://github.com/a1exevs/set-forge/pull/65
* [Common] Version increase v0.5.2 by @a1exevs in https://github.com/a1exevs/set-forge/pull/66

**Full Changelog**: https://github.com/a1exevs/set-forge/compare/v0.5.1...v0.5.2

# Release v0.5.1
## What's Changed
* [Common] RELEASE-NOTES.md update v0.5.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/58
* [Bugfix] Discarding active workout sessions when deleting a list by @a1exevs in https://github.com/a1exevs/set-forge/pull/59
* [Common] Version increase v0.5.1 by @a1exevs in https://github.com/a1exevs/set-forge/pull/60

**Full Changelog**: https://github.com/a1exevs/set-forge/compare/v0.5.0...v0.5.1

# Release v0.5.0
## What's Changed
* [Common] RELEASE-NOTES.md update v0.4.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/50
* [Bugfix] Register /profile route in Storybook page router by @a1exevs in https://github.com/a1exevs/set-forge/pull/48
* [Common] Add memory checks to Selectel deploy runbook by @a1exevs in https://github.com/a1exevs/set-forge/pull/49
* [Bugfix] Fix OG image layout and unify site metadata by @a1exevs in https://github.com/a1exevs/set-forge/pull/52
* [Common] Extend Selectel deploy runbook with memory checks and prod DB copy by @a1exevs in https://github.com/a1exevs/set-forge/pull/51
* [Common] Align local MySQL env examples and document volume reset for ERROR 1045 by @a1exevs in https://github.com/a1exevs/set-forge/pull/53
* [Feature] Workout sessions and history page by @a1exevs in https://github.com/a1exevs/set-forge/pull/54
* [Common] Version increase v0.5.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/55

**Full Changelog**: https://github.com/a1exevs/set-forge/compare/v0.4.0...v0.5.0

# Release v0.4.0
## What's Changed
* [Common] RELEASE-NOTES.md update v0.3.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/37
* [Common] Removing client Vercel deployment config by @a1exevs in https://github.com/a1exevs/set-forge/pull/38
* [Common] Adopting shared Prettier config for server code by @a1exevs in https://github.com/a1exevs/set-forge/pull/39
* [Common] Adding Docker log rotation and VDS log runbook by @a1exevs in https://github.com/a1exevs/set-forge/pull/40
* [Common] Removing duplicate NumericField from root src by @a1exevs in https://github.com/a1exevs/set-forge/pull/41
* [Feature] Profile page with bottom tabs and swipe navigation by @a1exevs in https://github.com/a1exevs/set-forge/pull/43
* [Common] Version increase v0.4.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/44

**Full Changelog**: https://github.com/a1exevs/set-forge/compare/v0.3.0...v0.4.0

# Release v0.3.0
## What's Changed
* [Common] RELEASE-NOTES.md update v0.2.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/16
* [Feature] Confetti on workout completion and numeric field improvements by @a1exevs in https://github.com/a1exevs/set-forge/pull/17
* [Common] Version increase v0.2.1 by @a1exevs in https://github.com/a1exevs/set-forge/pull/18
* [Bugfix] Workout form layout fix by @a1exevs in https://github.com/a1exevs/set-forge/pull/20
* [Testing] Release v0.2.1 by @a1exevs in https://github.com/a1exevs/set-forge/pull/19
* [Common] Restructuring the repo into a client-server monorepo by @a1exevs in https://github.com/a1exevs/set-forge/pull/23
* [Feature] Add temporary client-only export for workout lists. by @a1exevs in https://github.com/a1exevs/set-forge/pull/28
* [Common] Version increase v0.3.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/29
* [Fix] Revert temporary client-only export on develop by @a1exevs in https://github.com/a1exevs/set-forge/pull/30
* [Common] Pin dependencies by @renovate[bot] in https://github.com/a1exevs/set-forge/pull/27
* [Feature] docker-compose.yml, nginx, tests by @a1exevs in https://github.com/a1exevs/set-forge/pull/24

## New Contributors
* @renovate[bot] made their first contribution in https://github.com/a1exevs/set-forge/pull/27

**Full Changelog**: https://github.com/a1exevs/set-forge/compare/v0.2.0...v0.3.0

# Release v0.2.0
## What's Changed
* [Common] RELEASE-NOTES.md update v0.1.2 by @a1exevs in https://github.com/a1exevs/set-forge/pull/6
* [Refactoring] Consolidating Cursor Commands and Adding Component Specs by @a1exevs in https://github.com/a1exevs/set-forge/pull/7
* [Feature] Adding shared Dialog component by @a1exevs in https://github.com/a1exevs/set-forge/pull/8
* [Feature] Adding Confirm Dialog Component by @a1exevs in https://github.com/a1exevs/set-forge/pull/9
* [Documentation][Bugfix] Adding specs and fixing edge cases by @a1exevs in https://github.com/a1exevs/set-forge/pull/10
* [Feature] Workout list editing: Edit page, WorkoutListForm widget, and MenuButton by @a1exevs in https://github.com/a1exevs/set-forge/pull/11
* [Common] Version increase v0.2.0 by @a1exevs in https://github.com/a1exevs/set-forge/pull/12
* [Bugfix] Story runtime error by @a1exevs in https://github.com/a1exevs/set-forge/pull/14

**Full Changelog**: https://github.com/a1exevs/set-forge/compare/v0.1.2...v0.2.0

# Release v0.1.2
## What's Changed
* [Feature] Initial Project Setup with FSD Architecture by @a1exevs in https://github.com/a1exevs/set-forge/pull/1
* [Common][Feature][Tests][Storybook] MVP by @a1exevs in https://github.com/a1exevs/set-forge/pull/3

**Full Changelog**: https://github.com/a1exevs/set-forge/commits/v0.1.2
