// The CSS of the kit is lowered as in the app (client/vite.config.ts). Turbopack takes plugins by name only, and
// resolves this path from the working directory, not from here.
export default {
  plugins: {
    'postcss-nesting': {},
    '@csstools/postcss-global-data': { files: ['../packages/ui/src/styles/tokens/viewport.css'] },
    'postcss-custom-media': {},
  },
};
