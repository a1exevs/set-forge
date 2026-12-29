---
description: The public site in landing/ - a static Next.js site next to the app, what it shares with it, its texts, addresses, scripts and budget
paths:
  - "landing/**"
  - "client/nginx.conf"
  - "client/scripts/public-site.ts"
---

# Public Site

`landing/` is the page at the site root, the legal pages and the page for an unknown address: a Next.js site exported to
plain files and served by the nginx that serves the app. What it promises to a visitor:
[session](../../docs/domains/session.md) `session/public-page`, `session/legal-pages`, `session/unknown-address`.

## Two sites, one address

- The app and the public site are two builds. They share `@set-forge/ui` ([fsd-architecture](fsd-architecture.md) §10)
  and nothing else: no import from `client/`, no call to the API, no session. The one exception is
  `landing/src/texts/kit-texts.ts`: it takes the texts of the kit's components from the app's dictionaries at build.
- Between them only plain links with a full page load; the addresses of the app are in
  `landing/src/config/app-paths.ts`.
- An address of the public site is named twice: in `client/nginx.conf` for production, in
  `client/scripts/public-site.ts` for the Vite servers (dev, e2e, the stand), which serve the built `landing/out`.
- Any other address answers 404, so a new route of the app is named in the same two files too.
- Favicons, the manifest and the preview image are the app's files in `client/public/`.

## Static first

- The heading, the text and the links are in the HTML: the page reads and works without scripts. Motion and
  interaction are added to it, never in place of it.
- Components are server components; `'use client'` stands on the smallest part that needs the browser. Anything heavy
  is loaded after the page.
- `landing/src/lib/entry-script.ts` is the only inline script: it runs before the first paint.

## Pages

- A page lives under its language; its path is in `SITE_PATHS` (`landing/src/config/site.ts`), which gives it the site
  map, the languages of the header and the build check. Its title, description and addresses come from
  `landing/src/lib/page-metadata.ts`.
- The texts of the legal pages live in `landing/src/legal/` and nowhere else; a change of them follows
  [personal-data-compliance](personal-data-compliance.md).
- The page for an unknown address has no address of its own and is closed to search engines.

## Header

The header (`landing/src/page/site-header/`) keeps both ways in at hand, on a phone in place of the brand's name, and
leads to the sections of `landing/src/config/menu.ts`. The languages (`landing/src/page/languages/`) are a list of links
that opens without scripts, in the header or, on a phone, over the heading. Its height is `--site-header-height` in
`landing/src/app/globals.css`: whatever sticks under it and the scroll to a section start from there.

## Texts

`landing/src/texts/<language>.ts`, typed by the English one: a language that misses a text does not compile. No i18next:
the page is built once per language. A component takes its texts as a prop.

The features and the answers say only what the app does today: no ratings, reviews or numbers of users.

## Demo

- The visitor's program, workout and record live in `landing/src/demo/`: one state for the page (`DemoProvider`),
  gone when the page closes. It logs a set as the app does — by a double tap — and saves the file the app imports.
- The phone beside the heading and the training section show one workout: a set is logged in either by `useSetLog`.
  The phone is drawn on a wide page only; a real phone needs no picture of one.
- The page opens with a few sets logged (`landing/src/config/head-start.ts`): the first screen shows hot metal, not an
  empty workout.
- Each part is in the HTML, and its script comes after the page (`landing/src/demo/demo-parts.tsx`).
- A section about a planned feature names its flag in `landing/src/config/sections.ts`. The flags
  (`landing/src/config/features.ts`) are read at build by server components only: switched off, the feature is neither
  in the HTML nor in the scripts.

## Engineering view

- A part a developer may ask about stands in a `Part` (`landing/src/page/engineering/part.tsx`): its note and the link
  to its source are in the HTML and drawn only under the `data-engineering` attribute of the page.
- The sources are paths of this repository in `landing/src/config/part-sources.ts`: a moved folder moves there too.
- The figures are measured in the visitor's browser and stay there.

## Look

- The page is the app seen from outside: its logo, colors, corners, buttons, text type and theme are the app's own
  tokens. `landing/src/lib/entry-script.ts` sets the theme chosen in the app before the first paint, dark without one.
- The forge is the accent: a section is a `Plate` (`landing/src/page/plate/plate.module.css`), cold by default. Only
  the training section is hot and only the last call is blue; such a plate re-points the colors of the kit, so a
  control on it takes no color of its own. The exercise cards lie on the hot plate in the colors of the app
  (`landing/src/page/plate/app-colors.module.css`): the heat of their bars would drown in its orange.
- A section names the state of the metal over its heading only where it is a step of the forging.
- Display type is one variable family (`landing/src/page/display.module.css`): `font-stretch` squeezes or rolls it out.
  A font of the page has Latin and Cyrillic and is served from `landing/src/fonts/` with its license.
- A line of the rolled heading fills its column by the `fit` next to its text; a changed text is measured again.
- Motion stands under `prefers-reduced-motion: no-preference` and starts from a readable state: without it the page is
  finished, not switched off.

## Styles and code

[styling-guidelines](styling-guidelines.md), [design-tokens](design-tokens.md),
[component-typing](component-typing.md) and [typescript-guidelines](typescript-guidelines.md) hold here too. The files
Next.js names (`page.tsx`, `layout.tsx`) export functions; the folders under `src/` are named by purpose.

## Enforcement

| Rule | Checked by |
|---|---|
| No import of the app | `npm run landing:lint` · ESLint `@typescript-eslint/no-restricted-imports` · `landing/eslint.config.ts` |
| Types, styles, literal texts, unused code | `npm run landing:lint` · `landing/tsconfig.json` · `client/stylelint.config.mjs` · `landing/knip.jsonc` |
| Title, description, preview, language versions, links to the forms, the text of the legal pages, the site map, the script budget | `npm run landing:check:build` · `landing/scripts/check-build.ts` · `landing/scripts/page-checks.ts` |
| Contrast of the text in both themes, no sideways scroll, the look of the sign-in form | `npm run client:test:e2e` · `client/tests/e2e/tests/public-page-look.spec.e2e.ts` |
| The page without scripts; the way in for a guest and a signed-in visitor | `npm run client:test:e2e` · `client/tests/e2e/tests/public-page.spec.e2e.ts` |
| The header on a phone and on a wide page, its links, the answers without scripts | `npm run client:test:e2e` · `client/tests/e2e/tests/public-page-header.spec.e2e.ts` |
| The demo by mouse and keyboard, the phone beside the heading, the saved file imported by the app | `npm run client:test:e2e` · `client/tests/e2e/tests/public-page-demo.spec.e2e.ts` |
| The source of an outlined part exists | `npm run client:test:unit` · `landing/src/config/specs/part-sources.spec.unit.ts` |
| The engineering view, the running workout updated by its program, the seasonal line | `npm run client:test:e2e` · `client/tests/e2e/tests/public-page-engineering.spec.e2e.ts` |
| The features and the answers are true of the app | ❌ review |
| The addresses in nginx answer | CI job `production-stack` (`.github/workflows/production-images.yml`) |
| The legal pages without scripts and from the app, the answer to an unknown address, their look | `npm run client:test:e2e` · `client/tests/e2e/tests/legal-pages.spec.e2e.ts` |
| The routes of the app are named in nginx and in the Vite servers | `npm run client:test:unit` · `client/scripts/specs/public-site.spec.ts` |
| The addresses of the public site in nginx and in the Vite servers are the same; server components by default | ❌ review |
