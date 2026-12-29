/** Stylelint for the CSS of the client — `.claude/rules/styling-guidelines.md`, `.claude/rules/design-tokens.md`. */
import { fileURLToPath } from 'node:url';

const fromHere = path => fileURLToPath(new URL(path, import.meta.url));

const TOKEN_FILES = [
  fromHere('../packages/ui/src/styles/tokens.css'),
  fromHere('../packages/ui/src/styles/forge-palette.module.css'),
];

export default {
  extends: ['stylelint-config-standard'],
  plugins: ['stylelint-value-no-unknown-custom-properties', 'stylelint-declaration-strict-value'],
  rules: {
    // `font` would carry a weight and a size past the token check below: the longhands take tokens
    'property-disallowed-list': ['font'],
    // CSS modules: classes are camelCase keys of the `classes` object, `composes` names them
    'selector-class-pattern': ['^[a-z][a-zA-Z0-9]*$', { message: 'Expected a camelCase class name (%s)' }],
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global'] }],
    'property-no-unknown': [true, { ignoreProperties: ['composes'] }],
    'value-keyword-case': [
      'lower',
      {
        ignoreProperties: ['composes'],
        ignoreKeywords: ['BlinkMacSystemFont', 'Consolas', 'currentColor', 'srgb'],
      },
    ],
    'import-notation': 'string',
    // Safari 16 of the build targets has no media range syntax
    'media-feature-range-notation': 'prefix',
    // `:not(.a, .b)` weighs as one class, `:not(.a):not(.b)` as two: one notation keeps a guard's weight predictable
    'selector-not-notation': 'simple',
    // Safari of the build targets still needs these prefixes
    'property-no-vendor-prefix': [
      true,
      { ignoreProperties: ['background-clip', 'box-decoration-break', 'user-select'] },
    ],
    // A component is styled through its props and properties, never out-ranked: one class and one state at most, a
    // guard wrapped in `:where()`, nothing `!important`
    'selector-max-specificity': '0,2,0',
    'no-descending-specificity': true,
    'declaration-no-important': true,
    // A color token is named by where it stands: --color-<bg | text | border>-<role>
    'custom-property-pattern': [
      '^(?!color-(?!(bg|text|border)-))[a-z][a-z0-9]*(-[a-z0-9]+)*$',
      { message: 'Expected %s in kebab-case, a color as --color-<bg | text | border>-<role>' },
    ],
    // A color word stands only in a custom property definition; where a value is a name, `gold` is no color
    'color-named': [
      'never',
      {
        ignoreProperties: ['/^--/', 'composes', '/^grid-/', 'animation-name', 'container-name'],
        message: 'Expected a token or a named property of the module instead of %s',
      },
    ],
    // An easing curve is a token
    'declaration-property-value-disallowed-list': [
      {
        // The safe area is read through --size-safe-*, whose fallback carries a unit
        '/^(?!--size-safe-)/': ['/env\\(/'],
        '/^(transition|animation)/': ['/cubic-bezier\\(/'],
        // A color stands where its name says; the `fill` and `stroke` of a shape draw any of the three
        '/^(?!--|fill$|stroke$|background)/': ['/--color-bg-/'],
        '/^(?!--|fill$|stroke$|color$|caret-color$|text-decoration|-webkit-text-)/': ['/--color-text-/'],
        '/^(?!--|fill$|stroke$|border|outline|column-rule)/': ['/--color-border-/'],
      },
      {
        message:
          'Expected a token meant for %s (an --ease-*, a --size-safe-*, a --color-* of its element) instead of %s',
      },
    ],
    // A length or a time stands only in a custom property definition, so every number has a name — inside a function
    // too; `%`, `fr`, degrees and shares of the screen say what they are
    'unit-disallowed-list': [
      ['px', 'rem', 'em', 's', 'ms'],
      {
        ignoreProperties: Object.fromEntries(['px', 'rem', 'em', 's', 'ms'].map(unit => [unit, ['/^--/']])),
        // A media query cannot read a var(); a width in it is a breakpoint, checked below
        ignoreMediaFeatureNames: { em: ['/height$/'] },
        message: 'Expected a token or a named property of the module instead of a number in %s',
      },
    ],
    // The width of the viewport is a breakpoint token (`@media (--viewport-md)`); a component queries its container
    'media-feature-name-disallowed-list': [
      ['width', 'min-width', 'max-width'],
      { message: 'Expected a breakpoint (@media (--viewport-md)) or @container instead of %s' },
    ],
    // A var() names a token or the forge palette, or a local property of the module; one set from outside reads
    // with a fallback
    'csstools/value-no-unknown-custom-properties': [
      true,
      {
        importFrom: TOKEN_FILES,
      },
    ],
    // A literal lives only in a custom property definition: these properties take tokens
    'scale-unlimited/declaration-strict-value': [
      [
        '/color$/',
        'fill',
        'stroke',
        'font-weight',
        'font-size',
        'line-height',
        'opacity',
        'transition-duration',
        'transition-timing-function',
        'z-index',
        '/^(margin|padding)/',
        '/gap$/',
      ],
      {
        expandShorthand: true,
        ignoreValues: {
          '': ['inherit', 'initial', 'unset', 'currentColor', 'currentcolor', 'transparent', 'none', '0', 'auto'],
          'line-height': ['inherit', 'initial', 'unset', 'normal', '0'],
          opacity: ['inherit', 'initial', 'unset', '0', '1'],
          'z-index': ['/^(-1|\\d|10)$/', 'auto', 'inherit', 'initial', 'unset'],
        },
      },
    ],
  },
  // The public page adds properties of its own, which neither the client nor the kit has
  overrides: [
    {
      files: ['../landing/src/**/*.css'],
      rules: {
        'csstools/value-no-unknown-custom-properties': [
          true,
          { importFrom: [...TOKEN_FILES, fromHere('../landing/src/app/globals.css')] },
        ],
      },
    },
  ],
};
