import { defineConfig } from 'astro/config';

// SITE_URL и BASE_PATH задаются только при сборке для GitHub Pages
// (см. .github/workflows/pages.yml). На обычном хостинге сайт собирается в корень домена.
export default defineConfig({
  output: 'static',
  trailingSlash: 'ignore',
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
});
