// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { lastmodFromGit } from './src/lib/lastmod.mjs';

const LOCALES = [
  'en', 'da', 'de', 'fr', 'es', 'nl', 'pl', 'sv', 'no', 'fi',
  'cs', 'sk', 'hu', 'it', 'pt', 'el', 'hr', 'tr', 'ja', 'ko',
  'zh', 'he',
];

const lastmod = lastmodFromGit(LOCALES);

// Routing (all static, trailingSlash 'always'):
//   /                     English landing       src/pages/index.astro
//   /<lang>/              other landings        src/pages/[lang]/index.astro
//   /guides/, /<lang>/guides/                   src/pages/guides.astro, [lang]/guides.astro
//   /<slug>/, /<lang>/<slug>/   topic pages     src/pages/[slug].astro, [lang]/[slug].astro
//   /animal-sounds/, /<lang>/animal-sounds/     src/pages/animal-sounds.astro, [lang]/animal-sounds.astro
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
      // the last git change of the page's content; no date when git can't tell.
      // The index file gets the newest of these from the integration itself.
      serialize: (item) => ({ ...item, lastmod: lastmod(item.url) }),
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
