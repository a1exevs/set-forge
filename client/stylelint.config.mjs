/** Stylelint for the CSS of the client — `.claude/rules/styling-guidelines.md`. */
export default {
  extends: ['stylelint-config-standard'],
  rules: {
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
    // The build targets (Vite `modules`) have neither media range syntax nor complex `:not()` lists, and a list
    // would also lower the specificity of a chain
    'media-feature-range-notation': 'prefix',
    'selector-not-notation': 'simple',
    // Safari of the build targets still needs these prefixes
    'property-no-vendor-prefix': [
      true,
      { ignoreProperties: ['background-clip', 'box-decoration-break', 'user-select'] },
    ],
    // Unrelated selectors of one module trip it; the order of overrides is the job of the specificity limits
    'no-descending-specificity': null,
  },
};
