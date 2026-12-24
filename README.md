# Set Forge

<p align="center">
  <img src="client/public/logo-og.png" alt="Set Forge" width="712" />
</p>

## Description

Plan workouts as lists of exercises, count every set as you train, and keep the history of finished workouts.

Workspaces:

| Package | Path | Description          |
|--------|------|----------------------|
| **@set-forge/client** | [`client/`](client/) | React / Vite web app |
| **@set-forge/server** | [`server/`](server/) | Nest API / backend   |
| **@set-forge/landing** | [`landing/`](landing/) | Next.js public site: a static page in every interface language at the site root |
| **@set-forge/ui** | [`packages/ui/`](packages/ui/) | The interface kit: design tokens, controls and workout cards, compiled from source by the sites that draw them |
| **@set-forge/eslint-config** | [`packages/eslint-config/`](packages/eslint-config/) | ESLint rules shared by the client, the server and the root |

Shared release notes: [`RELEASE-NOTES.md`](RELEASE-NOTES.md) (repository root).

## Prerequisites

- Node **22.23.2**, npm **10.9.8** (pinned in [`.nvmrc`](.nvmrc): `nvm install && nvm use`)
- **Docker** for the local MySQL, both e2e suites and the prod stack
- **GitHub CLI** (`gh`) for the PR and release workflows

## Quick start

In Claude Code run `/setup` ([`.claude/skills/setup/SKILL.md`](.claude/skills/setup/SKILL.md)): it checks and
installs the prerequisites (macOS first, Windows / Linux fallbacks), walks you through `gh` authentication, installs dependencies,
creates the env files and verifies that the client and the server build and run.

Without Claude, the same steps by hand: install the prerequisites, then

```bash
npm install
npm run setup:env          # .env, server/.development.env, server/.e2e.env from their examples
npm run db:up              # wait until `docker compose --profile dev ps` shows mysql-dev and redis-dev healthy (~20 s on the first run)
npm run server:db:migrate && npm run server:db:seed
npm run client:e2e:install # once, for the client e2e
```

## CI (GitHub Actions)

| Workflow | Runs on | What it checks |
|----------|---------|----------------|
| [Project test](.github/workflows/project-test.yml) | `ubuntu-latest` | ESLint rules, repo scripts, client, public site and server unit |
| [E2E Tests](.github/workflows/e2e-tests.yml) | `windows-latest` + `ubuntu-latest` | Client Playwright e2e; server Jest e2e (Docker + Testcontainers) |
| [Project build](.github/workflows/project-build.yml) | `ubuntu-latest` | Format, lint, client / public site / server build, Storybook build |
| [Production images](.github/workflows/production-images.yml) | `ubuntu-latest` | The production images build from a clean checkout; the stack (without Caddy) starts with the example config, migrates and answers the health check through nginx |
| [Visual Tests](.github/workflows/visual-tests.yml) | `ubuntu-latest` | Every Storybook story against its reference screenshot (Playwright in Docker); the report is the `visual-report` artifact |

## Available scripts

Run from the **repository root**. Names mirror `package.json` workspaces and shared tooling.

### Root tooling

| Command | Description |
|--------|-------------|
| `npm run setup:env` / `npm run setup:env -- --fix` | Create the missing dev env files (`.env`, `server/.development.env`, `server/.e2e.env`) from their examples and check (or sync) the MySQL credentials between the root `.env` and `server/.development.env` ([`scripts/setup-env.ts`](scripts/setup-env.ts)) |
| `npm run setup:env -- --prod` / `-- --prod --fix` | Same for the prod stack: `.env` + `server/.production.env` (see [`DEPLOY-SELECTEL.md`](DEPLOY-SELECTEL.md#8-configure-environment-variables)) |
| `npm run prepare` | Husky install (runs automatically after `npm install` unless `HUSKY=0`) |
| `npm run format:root` / `npm run format:root:check` | Prettier for `scripts/**/*.ts`, `packages/eslint-config/**/*.ts` and the root `eslint.config.ts` (root `.prettierrc.cjs`) |
| `npm run lint:root` / `npm run lint:scripts` / `npm run lint:packages` / `npm run lint:config` / `npm run lint:eslint` / `npm run lint:docs` | Repo-wide checks (what CI runs): the repo scripts type-check (`scripts/tsconfig.json`), the packages type-check (`packages/eslint-config/tsconfig.json`), the root ESLint config type-checks (`tsconfig.json`), ESLint over `scripts/`, `packages/eslint-config/`, `lint-staged.config.cjs` and `eslint.config.ts`, domain docs in `docs/domains` are thin and point at real code |
| `npm run eslint-config:test` | Tests of the shared ESLint rules (`packages/eslint-config`, `node --test`) |
| `npm run lint:eslint:fix` | ESLint autofix for the same root files |
| `npm run version:patch` / `npm run version:minor` / `npm run version:major` | Bump version via `scripts/increase-version.ts` |
| `npm run update-version:patch` / `npm run update-version:minor` / `npm run update-version:major` | Version bump branch (`scripts/update-version.ts`), run by `/release` in phase A |

### Public site (`@set-forge/landing`)

The app's dev server shows the last build of the page at `/`; `landing:dev` serves the page alone with hot reload.

| Command | Description |
|---------|-------------|
| `npm run landing:dev` | Next.js dev server of the page (`http://localhost:5174/en`) |
| `npm run landing:build` | Static export to `landing/out` |
| `npm run landing:check:build` | Checks the export: titles, previews, language versions, links, the script budget |
| `npm run landing:format` / `npm run landing:format:check` | Prettier |
| `npm run landing:lint` | Types, ESLint, stylelint, knip |
| `npm run landing:test:unit` | Tests of the build checks (`node --test`) |

### Client (`@set-forge/client`)

| Command | Description |
|--------|-------------|
| `npm run client:dev` | Vite dev server |
| `npm run client:build` | Production build (`tsc && vite build`) |
| `npm run client:preview` | Preview production build (`client/dist`) |
| `npm run client:format` / `npm run client:format:check` | Prettier |
| `npm run client:lint` | Structure, stories, rules, linter config types, ESLint, Steiger, dictionaries, knip (what CI runs) |
| `npm run client:lint:structure` | FSD layers, slices, segments, public API, names by purpose, kebab-case |
| `npm run client:lint:stories` | A stories file next to every component, titles by FSD layer, pages in every viewport |
| `npm run client:lint:rules` | Claude Code rules in `.claude/rules` have one shape and their Enforcement references resolve |
| `npm run client:lint:config` | Types of `eslint.config.ts` and `linter/` (`tsconfig.linter.json`) |
| `npm run client:lint:eslint` / `npm run client:lint:eslint:fix` | ESLint (`:fix` applies its autofixes) |
| `npm run client:lint:fsd` | Steiger (FSD boundaries) |
| `npm run client:lint:i18n` | Dictionaries: every key used in code is in every language, none unused, none empty |
| `npm run client:lint:unused` | knip (unused files, exports, dependencies) |
| `npm run client:test:unit` / `npm run client:test:unit-cov` | Jest unit tests |
| `npm run client:test:e2e` | Playwright e2e (headless in CI; headed locally via config) |
| `npm run client:test:e2e:headed` | Playwright with a visible browser, one worker |
| `npm run client:test:e2e:ui` | Playwright UI mode (pick and watch tests) |
| `npm run client:test:e2e:debug` | Playwright debug (step through with inspector) |
| `npm run client:stand -- [--preset=empty\|user]` | Verification stand for a hand check: the e2e stack kept running on the ports of a free slot (API `5300+k`, client `5400+k`), throwaway MySQL, data from a preset (`client/tests/stand/`); needs Docker |
| `npm run client:stand:stop` | Stop the stands of this checkout (`-- --slot=<k>` another one, `-- --list` the running ones) |
| `npm run client:test` | Full client test script (unit + visual + e2e) |
| `npm run client:storybook` / `npm run client:build-storybook` | Storybook |
| `npm run client:test:visual` | Visual check: every Storybook story against its two references — the screenshot and the accessibility tree — in the Playwright Docker image (needs Docker; `-- --grep <story>` narrows it) |
| `npm run client:test:visual-update` | The same, refreshing the references of the stories that changed |
| `npm run client:docs` | TypeDoc |
| `npm run client:generate:icons` | Regenerate favicon/OG PNG/ICO from client `public/*.svg` (sources: `logo.svg`, `favicon.svg` — see [client README](client/README.md#generateicons)) |
| `npm run client:e2e:install` | Download Playwright browsers (once after install or Playwright upgrade) |
| `npm run client:check-deps` / `npm run client:upgrade-deps` | Dependency maintenance |

### Server (`@set-forge/server`)

| Command | Description |
|--------|-------------|
| `npm run server:start` | Nest `start` (production env) |
| `npm run server:start:dev` | Nest `start --watch` (development) |
| `npm run server:start:debug` | Nest debug + watch |
| `npm run server:start:prod` | Run `dist/src/main` |
| `npm run server:build` | TypeScript compile |
| `npm run server:format` / `npm run server:format:check` | Prettier |
| `npm run server:lint` | Linter config types, then ESLint |
| `npm run server:lint:config` | Types of `eslint.config.ts` and `linter/` (`tsconfig.linter.json`) |
| `npm run server:lint:eslint` / `npm run server:lint:eslint:fix` | ESLint (`:fix` applies its autofixes) |
| `npm run server:test:unit` / `npm run server:test:unit-watch` / `npm run server:test:unit-cov` / `npm run server:test:unit-debug` | Jest unit tests |
| `npm run server:test:e2e` | Jest e2e |
| `npm run server:db:migrate` / `:undo` / `:undo:all` / `:status` | Sequelize migrations against the local DB |
| `npm run server:db:seed` / `:undo` | Sequelize seeders against the local DB |
| `npm run server:check-deps` / `npm run server:upgrade-deps` | Dependency maintenance |

### Database (dev)

| Command | Description |
|--------|-------------|
| `npm run db:up` | `docker compose --profile dev up -d mysql-dev redis-dev` |
| `npm run db:down` | `docker compose --profile dev down` |
| `npm run db:logs` | MySQL logs (`-f`) |

### Production (Docker)

| Command | Description |
|--------|-------------|
| `npm run prod:update -- vX.X.X` | Update the production stack to a release: build, back up, migrate, switch, check health ([`DEPLOY-SELECTEL.md`](DEPLOY-SELECTEL.md#12-update-the-application)) |
| `npm run prod:db:backup` | Back up the production database (kept 30 days, at most 10) |
| `npm run prod:up` | Production compose up (`--build -d`): Caddy + client (nginx) + server + MySQL + Redis |
| `npm run prod:down` | Production compose down |
| `npm run prod:logs` | Caddy + server + client + MySQL logs (`-f`) |
| `npm run prod:db:migrate` / `:undo` / `:status` | Run Sequelize migrations inside the running prod `server-prod` container |
| `npm run prod:db:seed` / `:undo` | Run Sequelize seeders inside the running prod `server-prod` container |

#### Production topology (`--profile prod`)

A single `npm run prod:up` builds and starts five containers:

- `mysql` — no host port (API reaches it as `mysql:3306` on the compose network only).
- `redis` — no host port (API reaches it as `redis:6379`): the captcha answers and the failed sign-in counts, append-only file on the `redis_data_prod` volume.
- **Dev:** `mysql-dev` (profile `dev`) maps `127.0.0.1:${MYSQL_PUBLIC_PORT:-3306}` and `redis-dev` maps `127.0.0.1:${REDIS_PUBLIC_PORT:-6379}` for tools on the host (`npm run db:up`).
- `server-prod` — Nest API, **internal-only** (no host port; reachable inside the compose network as `server-prod:5000`).
- `client-prod` — nginx (image built from [`client/Dockerfile`](client/Dockerfile)) serving the built public site at `/` and the built SPA everywhere else on internal port 80. nginx also reverse-proxies `/api/` to `server-prod:5000` (see [`client/nginx.conf`](client/nginx.conf)).
- `caddy` — public TLS reverse proxy in front of `client-prod`; binds `${HTTP_PORT:-80}` and `${HTTPS_PORT:-443}` on the host and serves the whole app on one HTTPS origin.

Persistent Docker volumes:

- `mysql_data_dev` and `mysql_data_prod` keep dev/prod database files separate.
- `caddy_data` and `caddy_config` persist Caddy certificates and config state.
- `server_static` stores uploaded static files from `SERVER_STATIC=static`.
- `server_logs` stores application error logs from `SERVER_LOGS=logs`.

`server-prod` keeps a read-only root filesystem and can write only to `/tmp`, `/app/dist/static`, and `/app/dist/logs`.

#### Production environment files

Create these files before running `npm run prod:up` (`npm run setup:env -- --prod` copies the root `.env` and `server/.production.env` from their examples):

- Root `.env` (copy from [`.env.example`](.env.example)): compose-level values such as MySQL bootstrap credentials, `SITE_ADDRESS`, `VITE_PUBLIC_ORIGIN` (OG meta for the client Docker build), the legal/privacy build args `VITE_PRIVACY_OPERATOR_NAME_RU` / `VITE_PRIVACY_OPERATOR_NAME_EN` (per-language data-controller name shown in the Privacy Policy / Terms; `VITE_PRIVACY_OPERATOR_NAME` is an optional shared fallback) and `VITE_PRIVACY_CONTACT_EMAIL`, and optional host port overrides.
- `client/.env` (copy from [`client/.env.example`](client/.env.example), **local dev only**): Vite dev overrides such as `VITE_DEV_API_PROXY`, `VITE_PUBLIC_ORIGIN`, and `VITE_PRIVACY_OPERATOR_NAME_RU` / `VITE_PRIVACY_OPERATOR_NAME_EN` / `VITE_PRIVACY_CONTACT_EMAIL` for manual `vite build`.
- `server/.production.env` (copy from [`server/.production.env.example`](server/.production.env.example)): Nest runtime values such as `SERVER_URL`, `CLIENT_URL`, MySQL connection credentials, JWT/session secrets, `SERVER_STATIC` and `SERVER_LOGS`. The legal-document versions are not set here: they ship with the release (`server/src/common/constants/document-versions.ts`).

For local HTTPS checks on Windows, ports 80/443 are often occupied by `HTTP.sys`. Use this in the root `.env` and open `https://localhost:8443/`:

```env
SITE_ADDRESS=localhost
HTTP_PORT=8080
HTTPS_PORT=8443
```

When you use a non-default HTTPS port locally, include that port in `server/.production.env` too:

```env
SERVER_URL=https://localhost:8443
CLIENT_URL=https://localhost:8443
```

For a VDS, do not override `HTTP_PORT` / `HTTPS_PORT`; Caddy should bind real ports 80 and 443 so it can issue certificates and serve the app normally. Without a purchased domain you can use an `sslip.io` hostname:

```env
SITE_ADDRESS=185-10-20-30.sslip.io
VITE_PUBLIC_ORIGIN=https://185-10-20-30.sslip.io
```

Then set the matching public origin in `server/.production.env`:

```env
SERVER_URL=https://185-10-20-30.sslip.io
CLIENT_URL=https://185-10-20-30.sslip.io
```

The browser and API use the same origin. The frontend calls `/api/1.0/...`, nginx forwards `/api/` to `server-prod`, and Caddy handles HTTPS.

#### Database initialization

`synchronize` is `false` in every environment, so the API never creates tables on its own. After `npm run prod:up` finishes and `server-prod` is healthy, run migrations + the initial seeder once:

```bash
npm run prod:db:migrate         # creates roles, users, users_roles, refreshTokens, user_*
npm run prod:db:seed            # inserts default `user` / `admin` roles (idempotent)
```

Later releases are applied with `npm run prod:update -- vX.X.X`, which runs the pending migrations itself; every migration keeps the previous release working ([database-migrations rule](.claude/rules/database-migrations.md)).

For local development against `mysql-dev`, the equivalent flow is `npm run db:up` → `npm run server:db:migrate` → `npm run server:db:seed`. See [`server/README.md`](server/README.md#database-schema-sequelize-migrations) for full details and how to add new migrations.

## Development workflow

`/analyst` turns a feature request into a GitHub issue with acceptance criteria on the Set-forge project board
([`.claude/skills/analyst/SKILL.md`](.claude/skills/analyst/SKILL.md)); `/developer #<N>` takes it from the branch
through understanding, HLD and LLD to a reviewed commit
([`.claude/skills/developer/SKILL.md`](.claude/skills/developer/SKILL.md)), `/pr` opens the pull request, and
`/tester` covers its acceptance criteria with e2e tests
([`.claude/skills/tester/SKILL.md`](.claude/skills/tester/SKILL.md)). The
task, branch and title rules are in the skills under
[`.claude/skills/`](.claude/skills/).

## Release

Run `/release <patch|minor|major>` in Claude Code. The phases and PR titles are in
[`.claude/skills/release/SKILL.md`](.claude/skills/release/SKILL.md), the branch model and the labels in
[`.claude/skills/branches/SKILL.md`](.claude/skills/branches/SKILL.md).

## Deploy

**Full-stack production on [VDS Selectel](https://vds.selectel.ru/):** step-by-step deploy guide — [`DEPLOY-SELECTEL.md`](DEPLOY-SELECTEL.md) (Docker Compose + Caddy + MySQL on Ubuntu).

## Environment used for verification

- Node: `v22.23.2`
- npm: `10.9.8`
- Docker: `28.0.4`
- Docker Compose: `v2.34.0-desktop.1`

## Features

- Create workout lists with multiple exercises
- Track progress in interactive workout mode
- Real-time progress bars with gradient fills
- Double tap to mark sets complete
- Data persistence via backend API (MySQL) with authenticated sessions
- Bilingual (RU/EN) Privacy Policy and Terms of Use with explicit consent at registration (152-ФЗ)
- Versioned legal-document acceptance with a blocking re-consent gate after updates
- Self-service account deletion with full cascade removal of user data
- Dark theme by default (light theme ready)
- Mobile-first responsive design
- Touch-friendly UI (min 44px tap targets)

## Repository

- Repository: https://github.com/a1exevs/set-forge
- Project board: https://github.com/users/a1exevs/projects/9

## Useful links

- Nu Html Checker — https://validator.w3.org/nu/
