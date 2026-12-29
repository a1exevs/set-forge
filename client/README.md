# @set-forge/client — Set Forge Web Client

Workout planning and strength tracking web app (React, Vite, TanStack Router, FSD). This package lives under `client/` in the monorepo.

**Monorepo setup, versioning, and releases:** see the [root README](../README.md).

---

<p align="center">
  <img src="public/logo-og.png" alt="Set Forge" width="712" />
</p>

![React](https://img.shields.io/badge/React-19.3-61dafb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.0-646cff?logo=vite&logoColor=white)
![TanStack Query](https://img.shields.io/badge/TanStack%20Query-5.62-FF4154)
![TanStack Router](https://img.shields.io/badge/TanStack%20Router-1.160-FF4154)
![Zustand](https://img.shields.io/badge/Zustand-5.0-443e38)
![FSD](https://img.shields.io/badge/Architecture-FSD-blue)
![License](https://img.shields.io/badge/License-MIT-green)

## Description

Plan workouts as lists of exercises, count every set as you train, and keep the history of finished workouts.

**State:** server data via TanStack Query; client-only UI state (e.g. theme) via Zustand where needed.

## Prerequisites

From the **repository root**: Node `v22.23.2`, npm `v10.9.8` (see root README). Run `npm install` once at the root to install all workspaces and git hooks.

## Available scripts

From the **repository root**, use the `client:*` aliases (see [root README](../README.md#client-set-forgeclient)). From **`client/`**, use the names below.

| Command | Description |
|--------|-------------|
| `npm run dev` | Vite dev server |
| `npm run build` | `tsc && vite build` |
| `npm run preview` | Preview production build (`client/dist`) |
| `npm run format` / `npm run format:check` | Prettier |
| `npm run lint` | Structure, stories, rules, linter config types, ESLint, Steiger, dictionaries, knip |
| `npm run lint:structure` | FSD layers, slices, segments, public API, names by purpose, kebab-case |
| `npm run lint:stories` | A stories file next to every component, titles by FSD layer, pages in every viewport |
| `npm run lint:rules` | Claude Code rules in `.claude/rules` have one shape and their Enforcement references resolve |
| `npm run lint:config` | Types of `eslint.config.ts` and `linter/` (`tsconfig.linter.json`) |
| `npm run lint:eslint` / `npm run lint:eslint:fix` | ESLint (`:fix` applies its autofixes) |
| `npm run lint:fsd` | Steiger (FSD boundaries) |
| `npm run lint:i18n` | Dictionaries: every key used in code is in every language, none unused, none empty |
| `npm run lint:unused` | knip (unused files, exports, dependencies) |
| `npm run test:unit` / `npm run test:unit-cov` | Jest unit tests |
| `npm run test:e2e` | Playwright e2e (headless in CI; headed locally via config) |
| `npm run test:e2e:headed` | Playwright with a visible browser, one worker |
| `npm run test:e2e:ui` | Playwright UI mode (pick and watch tests) |
| `npm run test:e2e:debug` | Playwright debug (step through with inspector) |
| `npm run test` | Unit + visual + e2e |
| `npm run storybook` / `npm run build-storybook` | Storybook |
| `npm run test:visual` / `npm run test:visual-update` | Visual check of the Storybook stories in Docker / refresh its references |
| `npm run docs` | TypeDoc |
| `npm run generate:icons` | Regenerate favicon/OG PNG/ICO from `public/*.svg` (see below) |
| `npm run e2e:install` | Download Playwright browsers (required once after `npm install` or Playwright upgrade) |
| `npm run check-deps` / `npm run upgrade-deps` | Dependency maintenance |

### `generate:icons`

[`scripts/generate-public-icons.ts`](scripts/generate-public-icons.ts) — rasterizes SVG sources in [`public/`](public/) with `@resvg/resvg-js`, builds `favicon.ico` with `to-ico`.

**Source of truth (edit manually, then re-run the script):**

| File | Used for |
|------|----------|
| [`logo.svg`](public/logo.svg) | Header wordmark (`/logo.svg` on the home page); also drives OG assets |
| [`favicon.svg`](public/favicon.svg) | Anvil with two sparks — the logo mark and the icons of the installed app |
| [`favicon-tab.svg`](public/favicon-tab.svg) | The same mark with a bigger anvil and sparks for the smallest sizes — the browser tab |

[`manifest.json`](public/manifest.json) is **not** generated — update it by hand (app name, theme colors, icon paths).

**Generated output (commit together with the SVG sources):**

| File | From |
|------|------|
| `favicon-16x16.png`, `favicon-32x32.png`, `favicon-48x48.png` | `favicon-tab.svg` |
| `favicon-180x180.png`, `favicon-192x192.png`, `favicon-512x512.png` | `favicon.svg` |
| `favicon.ico` | PNG 16 / 32 / 48 |
| `logo-og.svg`, `logo-og.png` | `logo.svg` (1200×630, vertical padding for `og:image` in [`index.html`](index.html)) |

```bash
npm run generate:icons          # from client/
npm run client:generate:icons   # from repo root
```

### E2E (Playwright)

Browser binaries are **not** installed by `npm install`. Before the first e2e run (or after `@playwright/test` is upgraded):

```bash
npm run e2e:install          # from client/
# or from repo root:
npm run client:e2e:install
```

`test:e2e` runs **full-stack** Playwright scenarios: ephemeral MySQL (Testcontainers) + Nest + Vite on the ports of a free slot — the registry the verification stand uses (API `5300+k`, client `5400+k`), so runs from several checkouts and the stands next to them never collide, and local `client:dev` / `server:start:dev` stay untouched. With every slot taken the run stops at once and names the holders. CI claims no slot and keeps ports **5101** / **5174**. Docker must be running. `npm run setup:env` creates `server/.e2e.env` from its example (CI copies the example itself). To watch tests in a real browser window, use `test:e2e:headed` or `test:e2e:ui`.

## API base and dev proxy

The client always calls the API through the same-origin `/api/1.0` base path. In the production compose stack, `client-prod` nginx reverse-proxies `/api/` to `server-prod`, while Caddy provides HTTPS in front of nginx.

For local development, Vite proxies `/api` to a backend target:

- Default: `http://localhost:5001`
- Override: copy [`.env.example`](.env.example) to `.env` / `.env.local` and set `VITE_DEV_API_PROXY`, for example `https://staging.example.com`

`VITE_PUBLIC_ORIGIN` (see [`.env.example`](.env.example)) is substituted into `index.html` OG/Twitter meta tags at dev/build time. Use the same public origin as `CLIENT_URL` in production (no trailing slash). For the Docker stack, set it in the root `.env` — compose passes it as a build arg; env files are not copied into the image. See [DEPLOY-SELECTEL.md](../DEPLOY-SELECTEL.md#81-root-env).

`VITE_PRIVACY_OPERATOR_NAME_RU`, `VITE_PRIVACY_OPERATOR_NAME_EN`, and `VITE_PRIVACY_CONTACT_EMAIL` are taken from the environment by the build of the public site (`npm run landing:build`) and shown as the data controller and contact address on its Privacy Policy and Terms of Use pages; `client/.env` does not reach that build. The operator name is per language — the RU value renders on the Russian document, the EN value on the English one; `VITE_PRIVACY_OPERATOR_NAME` (unsuffixed) is an optional shared fallback for any language left unset. They fall back to placeholders when unset (dev, tests); set the real values before a public build. Like `VITE_PUBLIC_ORIGIN`, set them in the root `.env` for the Docker stack. See [DEPLOY-SELECTEL.md](../DEPLOY-SELECTEL.md#83-legal-documents--privacy).

In production, [`nginx.conf`](nginx.conf) sets `Cross-Origin-Resource-Policy: same-origin` on HTML and `/assets/` chunks, but `cross-origin` on root files from `public/` (`logo-og.png`, favicons, `manifest.json`, etc.) so browser-based OG preview tools can load the image. When adding a new root static file in `public/`, extend the `map` in `nginx.conf` if its name does not match the existing patterns.

The app intentionally keeps one same-origin API base for both prod and dev.

## Environment used for verification

- Node: `v22.23.2`
- npm: `10.9.8`
