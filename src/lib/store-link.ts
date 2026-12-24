// Every App Store link on the site goes through storeLink(), so clicks can be credited to a
// page: an Umami event for the click, App Store campaign parameters for the download.
//
//   <a class="…" {...storeLink(Astro.url, 'hero')}>…</a>
//
// Page and locale come from the page's own URL, so new page types need no extra wiring.
// (JSON-LD `installUrl` keeps the plain APP_STORE_URL.)
import { APP_STORE_URL, LOCALES } from '../data/content';

/** App Store Connect provider token (public; the same in every 12f campaign link). */
const PROVIDER_TOKEN = '127521693';
/** App Store Connect's limit for a campaign token. */
const CT_MAX = 40;

/** '/da/apps-for-1-year-olds/' → { locale: 'da', page: 'apps-for-1-year-olds' }; '/' → en, 'home'.
 *  A nested path is joined with dashes. */
function pageOf(url: URL): { locale: string; page: string } {
  const parts = url.pathname.split('/').filter(Boolean);
  const locale = LOCALES.includes(parts[0]) ? parts.shift()! : 'en';
  return { locale, page: parts.join('-') || 'home' };
}

/** `web-<locale>-<page>`. When that is too long, the end becomes a short hash of the whole,
 *  so two long names that start alike keep separate campaigns. */
function campaign(locale: string, page: string): string {
  const full = `web-${locale}-${page}`;
  if (full.length <= CT_MAX) return full;
  let h = 5381;
  for (const c of full) h = (h * 33 + c.charCodeAt(0)) >>> 0;
  const hash = h.toString(36);
  return `${full.slice(0, CT_MAX - hash.length - 1)}-${hash}`;
}

/** Attributes for an App Store `<a>`. `placement` says where on the page the link sits. */
export function storeLink(url: URL, placement: string) {
  const { locale, page } = pageOf(url);
  return {
    href: `${APP_STORE_URL}?pt=${PROVIDER_TOKEN}&ct=${campaign(locale, page)}&mt=8`,
    'data-umami-event': 'appstore-click',
    'data-umami-event-page': page,
    'data-umami-event-locale': locale,
    'data-umami-event-placement': placement,
  };
}
