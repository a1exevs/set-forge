---
description: Design tokens — the token files, palette and semantic levels, naming, units and breakpoints, locals, literals only in definitions
paths:
  - "client/src/**/*.css"
  - "client/.storybook/**/*.css"
  - "packages/ui/src/**/*.css"
  - "landing/src/**/*.css"
  - "client/scripts/check-tokens.ts"
  - "client/stylelint.config.mjs"
  - "client/vite.config.ts"
---

# Design Tokens

Every value of the interface that repeats or follows a theme is a token: a custom property of
`packages/ui/src/styles/tokens/`, gathered by `tokens.css` and imported once by `app/styles/global.css`. A
stylesheet reads tokens; a literal lives only where a custom property is defined.

## Files

| File | Holds |
|---|---|
| `palette.css` | raw hues `--palette-<family>-<step>` |
| `theme-dark.css`, `theme-light.css` | the semantic colors and shadows of each theme, on the palette; the same keys in both |
| `color.css` | semantic colors equal in both themes or built on the theme ones (`--color-on-danger`, `--shadow-focus`) |
| `space.css`, `size.css`, `type.css`, `radius.css`, `border.css`, `motion.css`, `layer.css` | the theme-independent scales |
| `viewport.css` | the breakpoints: `@custom-media --viewport-*`, global to every module through `@csstools/postcss-global-data` (`client/vite.config.ts`) |

## Two levels of color

- **Palette** — `--palette-<family>-<step>`: families by purpose, `neutral` (grays) and `accent` (the brand), status
  families by hue (`red`, `green`, `amber`); steps 50–950 run from light to dark, plus `white`. A rebrand changes
  the values, never the names. Only the token files read the palette.
- **Semantic** — `--color-<element>-<role>[-<state>]`, what components read: bg `page` / `surface` / `raised` /
  `control` / `hover` / `recessed`, text `default` / `muted` / `subtle` and the status text `primary` / `danger` /
  `success`, border `default` / `hover` / `heat` / `danger`; a fill `X` (`primary`, `danger`, `success`, `warning`,
  `heat`) with `on-X` for what lies on it.

## Contrast

- Every pair the interface draws meets WCAG 2 AA in both themes: 4.5:1 for text, 3:1 for a part of a control (a
  focus ring, a selected or a failed field's border).
- A fill and the text of the same status are separate tokens: one value seldom carries white on it and also reads
  on the page (`--color-danger` under `--color-on-danger`, `--color-text-danger` on a card).
- The pairs are listed in `client/scripts/contrast-pairs.ts`; a pair drawn somewhere new joins the list. What a
  token pair cannot show — a translucent layer, a mixed color, a local of a module — is caught by axe on the
  rendered stories ([storybook](storybook.md) Visual check); axe cannot measure text on a gradient or an image, so
  that text is checked by eye.

## Roles of the colors

One color, one meaning; a new element takes its color by what it is, not by how it should stand out:

| Color | Means | Where |
|---|---|---|
| Brand blue (`primary`) | can be pressed, or has the focus | buttons, links, the edge of a field in use, the selected option |
| Heat (`heat`, `border-heat`, `progress-*`) | work under way | below |
| Green (`success`) | done | the check mark and the status of an exercise, its sets in the history, a success toast |
| Red (`danger`) | destroys or failed | the button of a deletion, an error |
| Neutral | everything else | labels of a muscle group, counters, numbers, an edge under the pointer |

- A label that cannot be pressed is never blue: it would read as a link.
- A hot color means work under way: the progress of an exercise and of a workout (`HeatBar`), the edge and
  the mark of the current exercise, the sparks of a logged set. Done, the metal is cold steel with a check mark.
  Navigation and screens without progress have none.
- Outside the roles stand the logo, the art with its own palette (`forge-palette.module.css`) and the public site
  ([public-site](public-site.md) § Look).

## Scales

- Space: `--space-<n>` is n × 0.25rem (`--space-0-5` = 0.125rem); a step joins the scale when a layout needs it.
- Named steps: `--font-size-*`, `--font-weight-*`, `--line-height-*`, `--radius-*` (`full` for circles and pills),
  `--border-width-*`, `--shadow-*`, `--duration-*`, `--ease-*`, `--z-*`.
- Layout sizes by meaning: `--size-*` (touch target, controls, bars), `--width-*` (content columns). A control is
  never smaller than 24px (WCAG 2.5.8, AA); `--size-touch-target` is the default for touch.
- Breakpoints: `--viewport-sm` / `-md` / `-lg` in em; a `@container` threshold takes one of their values, so both
  kinds of query share one scale.
- A value put on a token is snapped to the nearest step, and the change is listed where the work is planned; a
  value no step fits is a new step, named by its place in the scale.

## Units

- A length is rem (a query em), so it follows the user's font size; `px` stands only in a custom property
  definition — a token or a local.
- A token keeps px where the size is physical, not typographic: the touch target and the control sizes (a finger
  does not grow with the font), border widths and focus offsets (a hairline), `--radius-full`. Content columns
  (`--width-*`) are rem: a column of text grows with its text.
- A px value that stays a length of its own is divided by 16, never snapped: at the default font size nothing moves.

## Locals

- A value of one component — art (the recap poster, the wordmark, the snow), a value set from TSX through `cssVars`
  — is a custom property of its module named after its owner (`--recap-size-year`, `--wordmark-fill`,
  `--heat-bar-covered`), never in a global namespace (`--color-`, `--space-`, …). A px value of one component (the
  wordmark stroke, a story's device frame, the 1×1 of a visually hidden block) is such a local too.
- A property set from outside the module is read with a fallback: `var(--progress, 0%)`.
- A module may re-point a global token for its subtree (`forge-palette.module.css`).
- A component of the kit reads its own properties: [styling-guidelines](styling-guidelines.md) § Closed
  components.

## Literals

- `color`, `background-color` and the other `*-color`, `fill`, `stroke`, `font-weight`, `font-size`, `margin`,
  `padding`, `gap`, `transition-duration` / `-timing-function` and `z-index` take tokens; `0`, `auto` and the
  keywords stay, a `z-index` from −1 to 10 stacks inside a component.
- A keyframe animation that stands for a transition — an element fading or sliding in — takes the motion tokens;
  choreography (a chart drawing in, reveals staged by delays) and loops keep their own timings: they are one-off.
- A function over tokens (`calc()`, `env()`, a gradient) stays; a literal inside it is a token or a local, as anywhere
  (`--wordmark-size: clamp(…)`).
- A color literal anywhere else is the value of a custom property, so every color has a name. In a gradient it is
  hex or `rgba()` (styling-guidelines, Tokens).

## Copies

The dark page background `--palette-neutral-900` is repeated where CSS does not reach: `theme-color` in
`client/index.html`, `themeColor` in `landing/src/app/[lang]/layout.tsx`, `theme_color` and `background_color` in
`client/public/manifest.json`; the forge palette is repeated as fallbacks in
`client/src/pages/recap/lib/recap-poster.ts`; `--color-primary-subtle` repeats the RGB of `--palette-accent-400` and
`-600` in the theme files. A change of the value changes them too.

## Related

- [styling-guidelines](styling-guidelines.md) — CSS modules, `composes`, the stylelint baseline.

## Enforcement

| Rule | Checked by |
|---|---|
| A `var()` names a defined token, the forge palette or a local of the module; an outside one has a fallback | `npm run client:lint` · `client/stylelint.config.mjs` · `stylelint-value-no-unknown-custom-properties` |
| Tokens, not literals, in the properties of § Literals | `npm run client:lint` · `client/stylelint.config.mjs` · `stylelint-declaration-strict-value` · stylelint `property-disallowed-list` |
| `px` only in custom property definitions | `npm run client:lint` · `client/stylelint.config.mjs` · stylelint `unit-disallowed-list` |
| A breakpoint is defined only in the token files and read; a `@container` threshold is a breakpoint value | `npm run client:lint` · `client/scripts/check-tokens.ts` |
| Every token is read; the themes have the same keys; the palette only in the token files; color literals only in definitions; locals out of the global namespaces | `npm run client:lint` · `client/scripts/check-tokens.ts` |
| A color by its role: blue only on what is pressed, no hot color outside work under way | ❌ review |
| Text on a gradient or an image is readable in both themes | ❌ review |
| The listed pairs meet WCAG 2 AA in both themes | `npm run client:lint` · `client/scripts/check-tokens.ts` · `client/scripts/contrast-pairs.ts` |
| The token checks find what they are for | `npm run client:test:unit` · `client/scripts/specs/token-checks.spec.ts` · `client/scripts/specs/contrast.spec.ts` |
| A pair drawn somewhere new is on the list; a fill and its text are separate tokens | ❌ review |
| Names by the levels and scales above; a local named after its owner | ❌ review |
| A token in px only for a physical size | ❌ review |
| No literal inside a function in the properties of § Literals (the lint passes functions) | ❌ review |
| Keyframe timings: the motion tokens for a transition, their own for choreography and loops | ❌ review |
| New values snapped to the scale; controls ≥ 24px | ❌ review |
| The copies follow a change of their value | ❌ review |
