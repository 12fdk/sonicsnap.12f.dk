// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://sonicsnap.12f.dk',
  trailingSlash: 'always',
  integrations: [sitemap()],
  i18n: {
    defaultLocale: 'en',
    locales: [
      'en', 'da', 'de', 'fr', 'es', 'nl', 'pl', 'sv', 'no', 'fi',
      'cs', 'sk', 'hu', 'it', 'pt', 'el', 'hr', 'tr', 'ja', 'ko',
      'zh', 'he',
    ],
  },
});
