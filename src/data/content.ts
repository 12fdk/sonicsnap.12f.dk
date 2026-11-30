// The real app content, from ios/SonicSnap/ContentSnapshot/content-snapshot.json.
// 10 categories, 137 items. The pictures are the app's own (public/img/items/*.png).

export interface Category {
  id: string;
  image: string; // /img/items/<name>.png
  count: number;
}

export const CATEGORIES: Category[] = [
  { id: 'pets', image: '/img/items/dog.png', count: 13 },
  { id: 'farm', image: '/img/items/bunny.png', count: 19 },
  { id: 'wild', image: '/img/items/lion.png', count: 46 },
  { id: 'sea', image: '/img/items/dolphin.png', count: 13 },
  { id: 'vehicles', image: '/img/items/ambulance.png', count: 18 },
  { id: 'instruments', image: '/img/items/banjo.png', count: 14 },
  { id: 'places', image: '/img/items/beach.png', count: 9 },
  { id: 'sport', image: '/img/items/soccer.png', count: 5 },
  { id: 'items', image: '/img/items/boat.png', count: 11 },
  { id: 'fantasy', image: '/img/items/dragon.png', count: 14 },
];

// Items shown in the showcase stage per category (the app's own pictures + names).
export const SHOWCASE_ITEMS: Record<string, string[]> = {
  pets: ['dog', 'cat', 'canary', 'bunny', 'bear', 'bees-sea'],
  farm: ['bunny', 'cat', 'bees-sea', 'dog', 'lion', 'bear'],
  wild: ['lion', 'bear', 'ants', 'dog', 'bees-sea', 'dragon'],
  sea: ['dolphin', 'jellyfish', 'crab', 'bees-sea', 'boat', 'canary'],
  vehicles: ['ambulance', 'bike', 'boat', 'soccer', 'cello', 'clarinet'],
  instruments: ['banjo', 'cello', 'clarinet', 'soccer', 'bike', 'boat'],
  places: ['beach', 'circus', 'city', 'boat', 'banjo', 'cello'],
  sport: ['soccer', 'badminton', 'basketball', 'bike', 'ambulance', 'cat'],
  items: ['boat', 'bike', 'cello', 'clarinet', 'circus', 'city'],
  fantasy: ['dragon', 'unicorn', 'Phoenix', 'lion', 'beach', 'cello'],
};

export const TOTAL_ITEMS = 137;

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
