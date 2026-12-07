// The real app content, from ios/SonicSnap/ContentSnapshot/content-snapshot.json.
// 10 categories, 137 items. The pictures are the app's own (public/img/items/*.webp).

export interface Category {
  id: string;
  image: string; // /img/items/<name>.webp
  count: number;
}

export const CATEGORIES: Category[] = [
  { id: 'pets', image: '/img/items/dog.webp', count: 13 },
  { id: 'farmanimals', image: '/img/items/bunny.webp', count: 19 },
  { id: 'wild_animals', image: '/img/items/bear.webp', count: 46 },
  { id: 'seaanimals', image: '/img/items/dolphin.webp', count: 13 },
  { id: 'vehicles', image: '/img/items/ambulance.webp', count: 18 },
  { id: 'instruments', image: '/img/items/banjo.webp', count: 14 },
  { id: 'places', image: '/img/items/beach.webp', count: 9 },
  { id: 'sport', image: '/img/items/soccer.webp', count: 5 },
  { id: 'items', image: '/img/items/bell.webp', count: 11 },
  { id: 'fantacy', image: '/img/items/dragon.webp', count: 14 },
];

// Items shown in the showcase stage per category — the app's own pictures + names,
// taken straight from the content snapshot (only items whose image ships in the snapshot).
// Categories with fewer than six image-backed items show fewer cells (no filler).
export const SHOWCASE_ITEMS: Record<string, string[]> = {
  pets: ['dog', 'cat', 'canary', 'bunny', 'ferret', 'goat'],
  farmanimals: ['bees', 'bunny', 'cat', 'cow', 'dog', 'goat'],
  wild_animals: ['ants', 'bear', 'bees', 'horse', 'lion', 'snake'],
  seaanimals: ['dolphin', 'jellyfish', 'crab'],
  vehicles: ['ambulance', 'bike', 'boat'],
  instruments: ['banjo', 'cello', 'clarinet'],
  places: ['beach', 'circus', 'city'],
  sport: ['badminton', 'basketball', 'soccer'],
  items: ['bell', 'blender', 'cuckooclock'],
  fantacy: ['dragon', 'unicorn', 'Phoenix'],
};

export const TOTAL_ITEMS = 137;

/* Sound files live in /public/audio/<id>.mp3 (trimmed to ~3s via scripts/export-sounds.py).
   Only the ids in this set have a real sound; tiles for everything else hide the speaker icon. */
export const HAS_SOUND: Set<string> = new Set([
  'Phoenix','ambulance','ants','badminton','banjo','basketball','bat','beach','bear','bees','bell',
  'bike','blender','bunny','canary','cat','clarinet','dog','dolphin','dragon','ferret','goat',
  'hamster','horse','mouse','parrot','pig','snake','soccer','unicorn',
]);

export const APP_STORE_URL =
  'https://apps.apple.com/app/sonicsnap-toddler-learning/id6739737364';

export const SITE = 'https://sonicsnap.12f.dk';

export const LOCALES = [
  'en','da','de','fr','es','nl','pl','sv','no','fi','cs','sk','hu','it','pt','el','hr','tr','ja','ko','zh','he',
];

// html lang attribute per site locale code
export const LANG_MAP: Record<string, string> = {
  en: 'en', da: 'da', de: 'de', fr: 'fr', es: 'es', nl: 'nl', pl: 'pl', sv: 'sv',
  no: 'no', fi: 'fi', cs: 'cs', sk: 'sk', hu: 'hu', it: 'it', pt: 'pt', el: 'el',
  hr: 'hr', tr: 'tr', ja: 'ja', ko: 'ko', zh: 'zh-Hans', he: 'he',
};

// Text direction per site locale (RTL: Hebrew; Arabic is listed for when it ships).
export const DIR: Record<string, 'ltr' | 'rtl'> = { ar: 'rtl', he: 'rtl' };

/** Locale prefix for in-site links: '' for English (served at the root), '/de' etc. */
export function localeBase(locale: string): string {
  return locale === 'en' ? '' : `/${locale}`;
}

/** Site-relative URL of a page in a locale. `path` is the locale-independent part,
 *  '' for the home page, 'guides/' or '<slug>/' (always with a trailing slash). */
export function localePath(locale: string, path = ''): string {
  return `${localeBase(locale)}/${path}`;
}

/** Absolute URL (for canonical, hreflang, og:url, JSON-LD). */
export function localeUrl(locale: string, path = ''): string {
  return `${SITE}${localePath(locale, path)}`;
}
