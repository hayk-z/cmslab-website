// @ts-check
import { rm } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import { defaultLocale, locales } from './src/i18n/locales.ts';

export default defineConfig({
  output: 'static',
  site: 'https://hayk-z.github.io',
  base: process.env.NODE_ENV === 'development' ? '/' : '/cmslab-website',
  integrations: [{
    name: 'exclude-local-assets',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        // Astro copies public assets even when the generated HTML never references them.
        await rm(new URL('images/collaborators/preview/', dir), { recursive: true, force: true });
        await rm(new URL('images/news/.gitkeep', dir), { force: true });
      },
    },
  }],
  server: { port: 4321 },
  vite: { server: { strictPort: true } },
  i18n: {
    defaultLocale,
    locales: [...locales],
    // The root page handles the redirect even on a static file host.
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
});
