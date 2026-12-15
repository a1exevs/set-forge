---
description: Styling — CSS modules next to components, camelCase classes, composes, responsive by viewport and container, no inline styles
paths:
  - "client/**"
---

# Styling Guidelines

Styles are plain CSS: component styles are CSS modules next to the component, global styles live in
`client/src/app/styles/global.css`. No preprocessor — what CSS lacks for us (nesting on older targets,
`@custom-media`) PostCSS lowers at build (`css.postcss` in `client/vite.config.ts`); each plugin goes once the build
targets support the feature natively.

## CSS modules

- `component-name.module.css` sits in the same directory as the component; components in `shared/ui/` have their
  own.
- Import as `classes` by relative path: `import classes from './component-name.module.css';` (never `src/...`).
- Native nesting: `&:hover`, `&.modifier`, `& .child`, `@media` inside a rule. No suffix concatenation (`&Header`,
  `&_x`) — a variant is a class of its own.
- Comments are `/* */`.

## Tokens

- Values come from the design tokens (`var(--space-4)`, `var(--color-text-muted)`): their files, names and where a
  literal may stand — [design-tokens](design-tokens.md).
- A colour inside a gradient stays in the legacy notation (hex, `rgba()`): one colour in modern syntax moves the
  whole gradient's interpolation to oklab.

## Shared blocks: `composes`

A block repeated in several modules is a class in a module of `client/src/shared/ui/styles/`, taken with `composes`
(the element gets both classes, the rules exist once):

```css
.input {
  composes: fieldDisabled from '@shared/ui/styles/field.module.css';
  padding: var(--space-2);
}
```

- `composes` is the first declaration of a rule whose selector is a single class.
- From inside `shared/ui` the path is relative (`'../styles/field.module.css'`); from other layers
  `@shared/ui/styles/…`.
- A parameter is a custom property set next to it (`--fade-bottom` for `loadingScreen`).
- A block applied under a condition (a media query, a state) cannot be composed — it is written out there.
- A component that renders the parts of a shared block takes their classes from its module
  (`action-progress.module.css`: `actionProgress`, `label`, `indicator`).

## Class naming

camelCase in `.module.css`: `.container`, `.primaryButton`, `.cardHeader` — not `.primary-button`.

## Patterns

- Several / conditional classes: template literals with `classes.x`, `isActive ? classes.active : ''`.
- Layout with Flexbox / Grid; what adapts to the width: § Responsive.
- `:not()` takes one simple selector, chained for several (`:not([data-disabled]):not(:disabled)`): a list would
  lower the specificity of the chain.

## Responsive

- A page and the app lay out by the viewport: `@media (--viewport-md)`, a breakpoint of
  [design-tokens](design-tokens.md); never a width literal.
- A component below the pages adapts to its container, not to the screen — it never knows where it is shown.
  Its root `.root` declares `container-type: inline-size`, its descendants query it with
  `@container (min-width: 48em)`: an element cannot query its own size. The one exception is the dialog: a
  portal bound to the window.
- A container is the containing block of its `position: fixed` descendants: what must stick to the window renders
  through a portal (the Headless UI `anchor`, the dialogs).
- A query that is not about width — `(hover: hover) and (pointer: fine)` for a hover effect,
  `prefers-reduced-motion` — stands anywhere; a hover effect never hides behind a width.
- A height by the screen (`height`, `min-height`, `max-height`) is a pair: `min-height: 100vh;` then
  `min-height: 100dvh;`. On a phone `vh` ignores the browser's toolbar, so a block sized by it overflows while the
  toolbar shows; `dvh` follows it, and `vh` stays the fallback for the build targets without `dvh`. A block at
  least the screen high composes `screenHeight` (`screen-height.module.css`); the pair is written out only where
  the property, the share or a condition differs.
- The prefix notation (`min-width:`): Safari 16 of the build targets (`build.target` in `client/vite.config.ts`)
  has no range syntax.

## No inline styles

- No `style` attribute (stories: see storybook).
- A runtime value (a progress width, a caller-given colour) reaches the stylesheet as a CSS custom property through
  `cssVars` from `@shared/lib`: `style={cssVars({ '--progress': `${n}%` })}` + `width: var(--progress, 0%);`.

## Enforcement

| Rule | Checked by |
|---|---|
| Valid standard CSS; camelCase classes; `composes` and `:global` known; prefix media notation; simple `:not()` | `npm run client:lint` · `client/stylelint.config.mjs` |
| No width literal in `@media`; the viewport only in pages, app and the dialog | `npm run client:lint` · stylelint `media-feature-name-disallowed-list` · `client/scripts/check-tokens.ts` |
| A screen height in `vh` is followed by its `dvh` | `npm run client:lint` · `client/scripts/check-tokens.ts` |
| An adaptive component queries a container on its own `.root`; a hover effect asks for hover, not width | ❌ review |
| `style` only via `cssVars()` in `ui` segments | `npm run client:lint` · ESLint `no-restricted-syntax` · `client/linter/rules/ui-segment-rule.ts` |
| CSS modules imported by relative path, no `src/...` | `npm run client:lint` · ESLint `no-restricted-imports` · `client/linter/rules/fsd-imports-rule.ts` |
| Legacy colours in gradients, module next to the component, repeated blocks via `composes` | ❌ review |
