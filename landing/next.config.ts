import type { NextConfig } from 'next';
import { resolve } from 'node:path';

const config: NextConfig = {
  // Plain files, served by the nginx that serves the app (client/nginx.conf)
  output: 'export',
  transpilePackages: ['@set-forge/ui'],
  // Named, or Next guesses it by a lockfile and takes the one of a checkout around this one
  turbopack: { root: resolve(import.meta.dirname, '..') },
  poweredByHeader: false,
};

export default config;
