---
description: Styling — SCSS modules next to components, camelCase classes, variables, no inline styles
paths:
  - "client/**"
---

# Styling Guidelines

Component styles are SCSS modules next to the component; global styles live in `client/src/app/styles/global.scss`.

## SCSS modules

- `component-name.module.scss` sits in the same directory as the component; components in `shared/ui/` have their
  own.
- Import as `classes` by relative path: `import classes from './component-name.module.scss';` (never `src/...`).
- `variables.scss` (tokens) and `mixins.scss` (shared style blocks such as `loading-screen`) are injected into every
  stylesheet by Vite (`css.preprocessorOptions.scss.additionalData`) — don't `@use` them. `@use` between files of
  `shared/ui/styles/` is relative (`@use './themes';`, `@use './variables' as *;`).
- A block repeated in several modules becomes a mixin in `mixins.scss`, with parameters for what differs.

## Class naming

camelCase in `.module.scss`: `.container`, `.primaryButton`, `.cardHeader` — not `.primary-button`.

## Variables

Use the variables of `client/src/shared/ui/styles/variables.scss` (`$spacing-*`, `$primary-color`, `$radius-*`,
`$shadow-*`, `$font-size-*`, `$z-*`) instead of literal values.

## Patterns

- Nesting: `&:hover`, `&.modifier`, `&Header`.
- Several / conditional classes: template literals with `classes.x`, `isActive ? classes.active : ''`.
- Responsive: `@media (min-width: 768px)`; layout with Flexbox / Grid; transitions `transition: all 0.2s ease-in-out`.
- A height, min-height or max-height by the screen goes through `@include viewport-height(min-height)` (a share:
  `viewport-height(max-height, 90)`), never a bare `vh`: on a phone `vh` ignores the browser's toolbar, so a block
  sized by it overflows the screen while the toolbar shows.

## No inline styles

- No `style` attribute (stories: see storybook).
- A runtime value (a progress width, a caller-given colour) reaches the stylesheet as a CSS custom property through
  `cssVars` from `@shared/lib`: `style={cssVars({ '--progress': `${n}%` })}` + `width: var(--progress, 0%);`.

## Enforcement

| Rule | Checked by |
|---|---|
| `style` only via `cssVars()` in `ui` segments | `npm run client:lint` · ESLint `no-restricted-syntax` · `client/linter/rules/ui-segment-rule.ts` |
| SCSS modules imported by relative path, no `src/...` | `npm run client:lint` · ESLint `no-restricted-imports` · `client/linter/rules/fsd-imports-rule.ts` |
| camelCase classes, variables instead of literals, module next to the component, repeated blocks as mixins | ❌ review |
| Screen heights through `viewport-height`, no bare `vh` | ❌ review |
