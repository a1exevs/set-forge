---
description: The public site in landing/ - a static Next.js page next to the app, what it shares with it, its texts, addresses, scripts and budget
paths:
  - "landing/**"
  - "client/nginx.conf"
  - "client/scripts/public-site.ts"
---

# Public Site

`landing/` is the page at the site root: a Next.js site exported to plain files and served by the nginx that serves the
app. What it promises to a visitor: [session](../../docs/domains/session.md) `session/public-page`.

## Two sites, one address

- The app and the public site are two builds. They share `@set-forge/ui` ([fsd-architecture](fsd-architecture.md) §10)
  and nothing else: no import from `client/`, no call to the API, no session.
- Between them only plain links with a full page load; the addresses of the app are in
  `landing/src/config/app-paths.ts`.
- An address of the public site is named twice: in `client/nginx.conf` for production, in
  `client/scripts/public-site.ts` for the Vite servers (dev, e2e, the stand), which serve the built `landing/out`.
- Favicons, the manifest and the preview image are the app's files in `client/public/`.

## Static first

- The heading, the text and the links are in the HTML: the page reads and works without scripts. Motion and
  interaction are added to it, never in place of it.
- Components are server components; `'use client'` stands on the smallest part that needs the browser. Anything heavy
  is loaded after the page.
- `landing/src/lib/entry-script.ts` is the only inline script: it runs before the first paint.

## Texts

`landing/src/texts/<language>.ts`, typed by the English one: a language that misses a text does not compile. No i18next:
the page is built once per language. A component takes its texts as a prop.

## Styles and code

[styling-guidelines](styling-guidelines.md), [design-tokens](design-tokens.md),
[component-typing](component-typing.md) and [typescript-guidelines](typescript-guidelines.md) hold here too. The files
Next.js names (`page.tsx`, `layout.tsx`) export functions; the folders under `src/` are named by purpose.

## Enforcement

| Rule | Checked by |
|---|---|
| No import of the app | `npm run landing:lint` · ESLint `@typescript-eslint/no-restricted-imports` · `landing/eslint.config.ts` |
| Types, styles, literal texts, unused code | `npm run landing:lint` · `landing/tsconfig.json` · `client/stylelint.config.mjs` · `landing/knip.jsonc` |
| Title, description, preview, language versions, links to the forms, the site map, the script budget | `npm run landing:check:build` · `landing/scripts/check-build.ts` · `landing/scripts/page-checks.ts` |
| The page without scripts; the way in for a guest and a signed-in visitor | `npm run client:test:e2e` · `client/tests/e2e/tests/public-page.spec.e2e.ts` |
| The addresses in nginx answer | CI job `production-stack` (`.github/workflows/production-images.yml`) |
| The addresses in nginx and in the Vite servers are the same; server components by default | ❌ review |
