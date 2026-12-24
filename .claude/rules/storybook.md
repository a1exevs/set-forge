---
description: Storybook — one stories file next to every component, titles by FSD layer, showcase stories, viewports, the visual check
paths:
  - "client/src/**/ui/**"
  - "client/src/**/*.stories.tsx"
  - "packages/ui/src/**"
  - "client/.storybook/**"
---

# Storybook

Every component has one `*.stories.tsx` next to it; the story is the component's visual contract and the input of
the visual check. Few stories per component, each showing one axis or one state, not one story per prop combination.

## One file per component

- `<component>.stories.tsx` sits in the component's folder, next to `<component>.tsx`. The data / logic / provider
  layers (`*-data-layer`, `*-logic-layer`, `*-provider`) belong to the same component and get no file of their own;
  the story renders the layer that shows the states with mocked props — the logic layer or the presentation. A data
  layer or provider is rendered only when it holds client-only state (`toaster-data-layer` reads the theme store,
  `confirm-dialog-provider` owns the dialog state), never one with server queries.
- `title` is the literal `'<Layer>/<ComponentName>'`: the FSD layer in PascalCase (`Pages`, `Widgets`, `Features`,
  `Entities`, `Shared`) and the component name in PascalCase — `'Shared/IconButton'`, `'Pages/HomePage'`. No
  variable, no slice or folder in the path (the sidebar is sorted by layer, see `.storybook/preview.tsx`).
- Helpers shared by stories live in `client/.storybook/`: `showcase.tsx` (`Frame`, `Row`, `Grid`, `Stack`, `Panel`,
  `Caption`, the `withFrame` decorator), `render-with-router.tsx` (a `shared` component around router `Link`s),
  `render-with-page-router.tsx` (a page: query client, confirm provider, routes), `helpers.ts` (viewport stories),
  `with-translate.tsx` (a presentation that takes `t`), `fixtures/` (mock entities).
- The toolbar language (`preview.tsx`) renders every story in the chosen language; a story never fixes the language
  itself.
- The toolbar theme (`preview.tsx`, dark by default) sets the app theme; a component that draws both themes shows the
  light one in its own story with `globals: { theme: 'light' }`, so the visual check shoots it.

## Shape of a `shared` story

```typescript
const meta = {
  title: 'Shared/Button',
  component: Button,
  args: { children: 'Save' },                   // the required props once
  decorators: [withFrame],                      // app background and padding
  parameters: { docs: { description: { component: 'One or two sentences: what it is, what the props mean.' } } },
} satisfies Meta<typeof Button>;

/** Primary, medium: the everyday form. */       // JSDoc on every story — autodocs shows it (viewport stories: § Pages, widgets, entities)
export const Default: Story = {};

/** `primary` confirms, `secondary` steps aside, `danger` destroys. */
export const Variant: Story = {
  render: (args): ReactElement => <Row>{VARIANTS.map((variant: Variant) => <Button {...args} variant={variant} />)}</Row>,
};
```

- `Default` plus one story per axis (`Variant`, `Size`, `Matrix`) and one per state (`Disabled`, `States`, `Open`).
  A matrix is one `render` mapping a local constant array into a `Row` / `Grid`.
- A state that needs a user action (an open menu, a dialog, a toast, a visible password) is reached through `play`
  from `@storybook/test`, so the references show the open state, not the trigger.
- Local state goes into a small `FC` demo (`StatefulSelect`) rendered by the story; the meta of such a component is
  annotated `Meta<typeof X>` instead of `satisfies`, so stories without `args` type-check.
- No inline `style`: the `showcase` wrappers, or a `<component>.stories.module.css` for classes the story itself
  needs (transition classes, a demo box).
- One viewport (the default) for `shared` components.
- The Accessibility panel (`@storybook/addon-a11y`, axe) is green on every story: a violation is fixed in the
  component, not hidden in the story. The visual check holds its `color-contrast` rule (§ Visual check).

## Pages, widgets, entities

- Pages render in every viewport: stories built with `buildDesktop4KStoryObj` / `buildDesktopStoryObj` /
  `buildTabletStoryObj` / `buildMobileStoryObj` from `storybook-dir/helpers`, named `<State><Viewport>` (`Desktop`,
  `PreviewMobile`). A page with several states shows the main one in all four viewports and the others where they
  matter.
- A story built by a `build<Viewport>StoryObj` helper needs no JSDoc: its `<State><Viewport>` name is the
  description, and the four viewports of one state would repeat one sentence. Add one where the state needs more
  than its name (`RegisterMismatchMobile`). Every other story keeps its JSDoc.
- Widgets pick their viewports by what the widget is: a bottom bar is mobile-first, a footer is shown in all four.
- Pages render through `.storybook/render-with-page-router.tsx` (`renderWithPageRouter`, `renderWithAuthRouter` for
  the auth forms) with fixtures from `.storybook/fixtures/` and `fn()` callbacks. Pages and widgets never render a
  data layer: theirs hold the queries.

## Visual check

`npm run client:test:visual` opens every story of the built Storybook and compares it with its two references: the
image in `client/tests/visual/__screenshots__/` and the accessibility tree — roles, names and states, as text — in
`client/tests/visual/__accessibility__/`. It runs in the Playwright Docker image, so the pixels match on every
machine and in CI (`client/tests/visual/`, `client/scripts/run-visual-tests.ts`). An intended change refreshes the
references with `npm run client:test:visual-update` in the same change; the report with each reference, what the
run got and their difference is `client/playwright-report/visual/`. `-- --grep <pattern>` narrows either command to
the stories whose title matches; the pattern has no spaces — `.` stands for one (`MenuButton.+Default`), because a
quoted space does not survive npm on Windows.

- The tree is what guards the markup: a role, a name or a state that changes with no visible change fails the
  check, so a state worth guarding is a story — there are no hand-written snapshot tests.
- Then axe runs its `color-contrast` rule on the story in both themes: the second theme is set in place, unless the
  story fixes its own (`globals.theme`) — its pair story covers the other one. A violation fails the story with the
  element, its colors and their ratio.
- A matrix story covers all its variants in one image, and `play` decides what the image shows.
- The page takes the size of the story's `viewport.defaultViewport` (what the `build*StoryObj` helpers set), else
  `DEFAULT_VIEWPORT` of `client/tests/visual/helpers/stories.ts`; the image is the full page, portals included.
- The `visual` parameter: `prefersReducedMotion: 'reduce'` for a story that animates, so the image is the final
  frame; `mask: ['<selector>']` paints over an element that is random by design; `disableSnapshot: true` for a
  story that cannot hold still at all.
- Nothing in a story depends on time, randomness or the network: fixtures and `fn()` only.
- A reference holds one state; that two states keep the screen in place (a skeleton and what it stands for, a control
  and its replacement) is a measurement of both stories in `client/tests/visual/tests/layout.spec.visual.ts`.

## Enforcement

| Rule | Checked by |
|---|---|
| A `<component>.stories.tsx` next to every component of a `ui` segment (layers count as the component); no orphan story | `npm run client:lint` · `client/scripts/check-stories.ts` |
| `title` is the literal `'<Layer>/<ComponentName>'` | `npm run client:lint` · `client/scripts/check-stories.ts` |
| Page stories cover `Desktop4k`, `Desktop`, `Tablet` and `Mobile` | `npm run client:lint` · `client/scripts/check-stories.ts` |
| JSDoc on every story not built by a `build<Viewport>StoryObj` helper | `npm run client:lint` · `client/scripts/check-stories.ts` |
| Stories compile and render | `npm run client:build-storybook` |
| Every story matches its reference image and accessibility tree, the same in every run | `npm run client:test:visual` · `client/tests/visual/tests/stories.spec.visual.ts` |
| The measured pairs of states keep the screen in place | `npm run client:test:visual` · `client/tests/visual/tests/layout.spec.visual.ts` |
| `Default` + one story per axis / state, matrices in `Row` / `Grid` | ❌ review |
| User-driven states reached through `play` | ❌ review |
| Every story meets WCAG 2 AA contrast in both themes, except text on a gradient or an image | `npm run client:test:visual` · `client/tests/visual/helpers/contrast.ts` |
| The Accessibility panel is green on every story (the rules other than contrast) | ❌ review |
| No inline `style`; wrappers from `client/.storybook/showcase.tsx` or a `*.stories.module.css` | ❌ review |
