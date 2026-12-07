// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const LOCALES = [
  'en', 'da', 'de', 'fr', 'es', 'nl', 'pl', 'sv', 'no', 'fi',
  'cs', 'sk', 'hu', 'it', 'pt', 'el', 'hr', 'tr', 'ja', 'ko',
  'zh', 'he',
];

// Routing (all static, trailingSlash 'always'):
//   /                     English landing       src/pages/index.astro
//   /<lang>/              other landings        src/pages/[lang]/index.astro
//   /guides/, /<lang>/guides/                   src/pages/guides.astro, [lang]/guides.astro
//   /<slug>/, /<lang>/<slug>/   topic pages     src/pages/[slug].astro, [lang]/[slug].astro
//   /en/                  → / (old English URL, kept as a redirect)
// https://astro.build/config
export default defineConfig({
  site: 'https://sonicsnap.12f.dk',
  trailingSlash: 'always',
  redirects: {
    '/en': '/',
  },
  integrations: [
    sitemap({
      // the /en/ redirect page is not content
      filter: (page) => page !== 'https://sonicsnap.12f.dk/en/',
      // hreflang alternates per URL group (only the locales that have the page)
      i18n: {
        defaultLocale: 'en',
        locales: Object.fromEntries(LOCALES.map((l) => [l, l === 'zh' ? 'zh-Hans' : l])),
      },
    }),
  ],
  i18n: {
    defaultLocale: 'en',
    locales: LOCALES,
  },
});
