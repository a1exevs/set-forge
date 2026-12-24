/** Stylelint for the CSS of the client — `.claude/rules/styling-guidelines.md`, `.claude/rules/design-tokens.md`. */
import { fileURLToPath } from 'node:url';

const fromHere = path => fileURLToPath(new URL(path, import.meta.url));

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
    // px only in a custom property definition: lengths are rem, so they follow the user's font size
    'unit-disallowed-list': [
      'px',
      { ignoreProperties: { px: ['/^--/'] }, message: 'Expected rem or a token instead of px (%s)' },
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
        importFrom: [
          fromHere('../packages/ui/src/styles/tokens.css'),
          fromHere('../packages/ui/src/styles/forge-palette.module.css'),
          fromHere('../landing/src/app/globals.css'),
        ],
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
          'z-index': ['/^(-1|\\d|10)$/', 'auto', 'inherit', 'initial', 'unset'],
        },
      },
    ],
  },
};
