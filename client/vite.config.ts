import { TanStackRouterVite } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, '');
  const publicOrigin = env.VITE_PUBLIC_ORIGIN || 'https://localhost';
  process.env.VITE_PUBLIC_ORIGIN = publicOrigin;
  // Prefer process.env so Playwright e2e can override without a .env file (the ports of its slot).
  const devServerPort = Number(process.env.VITE_DEV_SERVER_PORT || env.VITE_DEV_SERVER_PORT || 5173);
  const apiProxyTarget = process.env.VITE_DEV_API_PROXY || env.VITE_DEV_API_PROXY || 'http://localhost:5001';
  const devClientOrigin = `http://localhost:${devServerPort}`;

  return {
    // Baked into the bundle at build time; keeps the real operator identity out of the
    // (public) source. Empty when unset — the privacy page falls back to placeholders.
    define: {
      __PRIVACY_OPERATOR_NAME__: JSON.stringify(env.VITE_PRIVACY_OPERATOR_NAME || ''),
      __PRIVACY_OPERATOR_NAME_RU__: JSON.stringify(env.VITE_PRIVACY_OPERATOR_NAME_RU || ''),
      __PRIVACY_OPERATOR_NAME_EN__: JSON.stringify(env.VITE_PRIVACY_OPERATOR_NAME_EN || ''),
      __PRIVACY_CONTACT_EMAIL__: JSON.stringify(env.VITE_PRIVACY_CONTACT_EMAIL || ''),
    },
    server: {
      port: devServerPort,
      strictPort: true,
      proxy: {
        '/api': {
          target: apiProxyTarget,
          changeOrigin: true,
          configure: proxy => {
            // Nest CORS whitelist uses CLIENT_URL (SPA origin). changeOrigin rewrites Host
            // to the API target; keep Origin aligned with the browser so preflight succeeds.
            proxy.on('proxyReq', proxyReq => {
              proxyReq.setHeader('Origin', devClientOrigin);
            });
          },
        },
      },
    },
    plugins: [
      TanStackRouterVite({
        routesDirectory: './src/app/routes',
        generatedRouteTree: './src/app/router/route-tree.gen.ts',
      }),
      react(),
    ],
    resolve: {
      alias: {
        '@pages': resolve(__dirname, './src/pages'),
        '@widgets': resolve(__dirname, './src/widgets'),
        '@features': resolve(__dirname, './src/features'),
        '@entities': resolve(__dirname, './src/entities'),
        '@shared': resolve(__dirname, './src/shared'),
      },
    },
    css: {
      preprocessorOptions: {
        scss: {
          // Every stylesheet gets the tokens and the mixins of shared/ui/styles without an @use of its own.
          additionalData: ['variables', 'mixins']
            .map(
              (name: string): string =>
                `@use "${resolve(__dirname, `./src/shared/ui/styles/${name}.scss`).replace(/\\/g, '/')}" as *;`,
            )
            .join(' '),
        },
      },
    },
  };
});
