---
description: Styling — CSS modules next to components, camelCase classes, tokens, composes, no inline styles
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

- The tokens are custom properties of `client/src/shared/ui/styles/tokens.css` (imported once by `global.css`):
  `var(--spacing-md)`, `var(--color-primary)`, `var(--radius-md)`, `var(--font-size-sm)`, `var(--z-modal)` — never a
  literal value they cover.
- A value set by a theme comes from a token, so it switches with `data-theme`.
- A colour inside a gradient stays in the legacy notation (hex, `rgba()`): one colour in modern syntax moves the
  whole gradient's interpolation to oklab.

## Shared blocks: `composes`

A block repeated in several modules is a class in a module of `client/src/shared/ui/styles/`, taken with `composes`
(the element gets both classes, the rules exist once):

```css
.input {
  composes: fieldDisabled from '@shared/ui/styles/field.module.css';
  padding: var(--spacing-sm);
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
- Responsive: `@media (min-width: 768px)` — the prefix notation, the range syntax (`width >= …`) is beyond the build
  targets; layout with Flexbox / Grid.
- `:not()` takes one simple selector, chained for several (`:not([data-disabled]):not(:disabled)`): a list would
  lower the specificity of the chain.

## No inline styles

- No `style` attribute (stories: see storybook).
- A runtime value (a progress width, a caller-given colour) reaches the stylesheet as a CSS custom property through
  `cssVars` from `@shared/lib`: `style={cssVars({ '--progress': `${n}%` })}` + `width: var(--progress, 0%);`.

## Enforcement

| Rule | Checked by |
|---|---|
| Valid standard CSS; camelCase classes; `composes` and `:global` known; prefix media notation; simple `:not()` | `npm run client:lint` · `client/stylelint.config.mjs` |
| `style` only via `cssVars()` in `ui` segments | `npm run client:lint` · ESLint `no-restricted-syntax` · `client/linter/rules/ui-segment-rule.ts` |
| CSS modules imported by relative path, no `src/...` | `npm run client:lint` · ESLint `no-restricted-imports` · `client/linter/rules/fsd-imports-rule.ts` |
| Tokens instead of literals, legacy colours in gradients, module next to the component, repeated blocks via `composes` | ❌ review |
