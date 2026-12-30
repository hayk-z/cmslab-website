// @ts-check
import { defineConfig } from 'astro/config';
import { defaultLocale, locales } from './src/i18n/locales.ts';

export default defineConfig({
  output: 'static',
  server: { port: 4321 },
  vite: { server: { strictPort: true } },
  i18n: {
    defaultLocale,
    locales: [...locales],
    // The root page handles the redirect even on a static file host.
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
});
