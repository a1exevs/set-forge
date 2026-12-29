---
description: Styling — CSS modules next to components, camelCase classes, composes, responsive by viewport and container, no inline styles
paths:
  - "client/**"
  - "packages/ui/**"
  - "landing/**"
---

# Styling Guidelines

Styles are plain CSS: component styles are CSS modules next to the component, global styles live in
`packages/ui/src/styles/base.css`, the app's own in `client/src/app/styles/global.css`. No preprocessor — what
CSS lacks for us (nesting on older targets, `@custom-media`) PostCSS lowers at build (`css.postcss` in
`client/vite.config.ts`, `landing/postcss.config.mjs`); each plugin goes once the build targets support the feature
natively.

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
- A color inside a gradient stays in the legacy notation (hex, `rgba()`): one color in modern syntax moves the
  whole gradient's interpolation to oklab.

## Shared blocks: `composes`

A block repeated in several modules is a class in a module of `packages/ui/src/styles/`, taken with `composes`
(the element gets both classes, the rules exist once):

```css
.input {
  composes: fieldDisabled from '@set-forge/ui/styles/field.module.css';
  padding: var(--space-2);
}
```

- `composes` is the first declaration of a rule whose selector is a single class.
- From inside the kit the path is relative (`'../../styles/field.module.css'`); from the client
  `@set-forge/ui/styles/…`.
- A parameter is a custom property set next to it (`--loading-screen-fade-bottom` for `loadingScreen`).
- A block applied under a condition (a media query, a state) cannot be composed — it is written out there.
- A component that renders the parts of a shared block takes their classes from its module
  (`action-progress.module.css`: `actionProgress`, `label`, `indicator`).

## Closed components

A component of the kit or `shared/ui` takes no `className` and no `style`: its look comes from its props and its own
properties, so a caller never out-ranks it and a change of the kit is seen in the kit. A look a caller needs takes
the first step that fits:

1. **The parent.** Space, size and placement belong to the parent: `gap`, `padding`, a wrapper that positions the
   control (a close button, a FAB), `> *` for the layout of the children — never their look.
2. **An area.** A subtree in other colors re-points the semantic tokens for itself (`forge-palette.module.css`):
   every control inside follows.
3. **A variant.** A meaning that recurs in two places or more is a prop of the component (`variant`, `size`,
   `fullWidth`, `align`): an enum for the look, a boolean only for a state or the layout.
4. **A component property.** A one-off sets a property of the component on a wrapper (`--button-primary-bg`).

A component reads each of its properties (`--<component>-*`, named after its folder) once, with the semantic token
as the default: `var(--button-secondary-bg, var(--color-bg-control))`. A default on `:root` would resolve the
semantic token there and hide an area's re-pointing from the component. A value read in several places is resolved
once on the component into a property of its own (`--icon-button-ghost-ink`). A property set anywhere is read
somewhere.

## Specificity

- A selector is at most one class and one state (`0,2,0`); nothing is `!important`.
- A state guard goes into `:where()`, which adds nothing:
  `&:where([data-hover]:not([data-disabled]):not(:disabled))`. A variant is a flat class, so `.button.primary`
  plus its guard stays at `0,2,0`; a theme scope is `:global(:where(:root[data-theme='light'])) &`.
- A library whose styles cannot be layered runs unstyled, and its look is written in the wrapper's module (the
  toaster).

## Class naming

camelCase in `.module.css`: `.container`, `.primaryButton`, `.cardHeader` — not `.primary-button`.

## Patterns

- Several / conditional classes: template literals with `classes.x`, `isActive ? classes.active : ''`.
- Layout with Flexbox / Grid; what adapts to the width: § Responsive.
- `:not()` takes one simple selector, chained for several (`:not([data-disabled]):not(:disabled)`): a list would
  lower the specificity of the chain.

## Responsive

- Mobile first: the styles outside a query are the phone's, and a query about width only adds what a wider screen or
  container changes. No `max-width` query and no `not` before a width: they undo the base instead of building on it.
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
- The page runs under the system's bars (`viewport-fit=cover`): `#root` keeps its content inside the safe area, so a
  block as high as the screen takes `--size-safe-top` and `--size-safe-bottom` off. What is `position: fixed` or in a
  portal is not held by `#root`: its content adds `--size-safe-*` itself, a layer over the whole screen (a backdrop, the
  snow) stays edge to edge.
- The prefix notation (`min-width:`): Safari 16 of the build targets (`build.target` in `client/vite.config.ts`)
  has no range syntax.

## No inline styles

- No `style` attribute (stories: see storybook).
- A runtime value (a progress width, a caller-given color) reaches the stylesheet as a CSS custom property through
  `cssVars` from `@shared/lib`: `style={cssVars({ '--progress': `${n}%` })}` + `width: var(--progress, 0%);`.

## Enforcement

| Rule | Checked by |
|---|---|
| Valid standard CSS; camelCase classes; `composes` and `:global` known; prefix media notation; simple `:not()` | `npm run client:lint` · `client/stylelint.config.mjs` |
| No width literal in `@media`; the viewport only in pages, app and the dialog | `npm run client:lint` · stylelint `media-feature-name-disallowed-list` · `client/scripts/check-tokens.ts` |
| Mobile first: no `max-width` and no `not` in a query about width | `npm run client:lint` · stylelint `media-feature-name-disallowed-list` · `client/scripts/check-tokens.ts` |
| The styles outside a query are the phone's | ❌ review |
| A screen height in `vh` is followed by its `dvh` | `npm run client:lint` · `client/scripts/check-tokens.ts` |
| A screen-high block, a fixed element and a portal's content stay inside the safe area | ❌ review |
| An adaptive component queries a container on its own `.root`; a hover effect asks for hover, not width | ❌ review |
| At most `0,2,0`, no `!important`, overrides in source order | `npm run client:lint` · stylelint `selector-max-specificity` · stylelint `no-descending-specificity` · stylelint `declaration-no-important` |
| No `className` / `style` on `Button` and `IconButton` | `npm run client:test:unit` · `packages/ui/src/controls/button/specs/button.spec.unit.tsx` · `packages/ui/src/controls/icon-button/specs/icon-button.spec.unit.tsx` |
| A component property read only by its folder, once; every property set is read | `npm run client:lint` · `client/scripts/check-tokens.ts` |
| No `className` on the rest of `shared/ui`; a look change by the first step that fits | ❌ review |
| `style` only via `cssVars()` in `ui` segments | `npm run client:lint` · ESLint `no-restricted-syntax` · `client/linter/rules/ui-segment-rule.ts` |
| CSS modules imported by relative path, no `src/...` | `npm run client:lint` · ESLint `no-restricted-imports` · `client/linter/rules/fsd-imports-rule.ts` |
| Legacy colors in gradients, module next to the component, repeated blocks via `composes` | ❌ review |
