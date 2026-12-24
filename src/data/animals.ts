// The free animal sounds page (/animal-sounds/, /<lang>/animal-sounds/).
//
// - src/data/animal-sounds.json: the animals, their group, and where each sound comes from.
//   `guess`: easy enough for the guessing game. `kin`: animals that sound alike; the game never
//   offers two of the same kin. The media is written by scripts/export-animal-sounds.py.
// - src/animal-sounds/<lang>.json: all text. The page exists only in the languages with a file;
//   canonical, hreflang, sitemap and the links to the page follow from that.
// - The slug is the same in every language, as for the guides: the language switcher and the
//   sitemap's hreflang groups match pages by path.
import { LOCALES } from './content';
import list from './animal-sounds.json';

export const ANIMALS_PATH = 'animal-sounds/';
export const GROUPS = ['pets', 'farm', 'wild', 'sea'] as const;
export type Group = (typeof GROUPS)[number];

export interface AnimalsText {
  meta: { title: string; description: string };
  kicker: string;
  title: string;
  lede: string;
  jump: string;
  groups: Record<Group, string>;
  guess: Record<'nav' | 'title' | 'intro' | 'start' | 'again' | 'next' | 'ask' | 'wrong' | 'right', string>;
  facts: string;
  faq: { q: string; a: string }[];
  cta: { heading: string; sub: string };
  teaser: { title: string; sub: string; action: string };
  animals: Record<string, { name: string; says: string; fact?: string }>;
}

export interface Animal {
  id: string;
  group: Group;
  kin: string;
  guess: boolean;
  image: string;
  audio: string;
  name: string;
  says: string;
  fact?: string;
}

const files = import.meta.glob<AnimalsText>('../animal-sounds/*.json', { eager: true, import: 'default' });
const texts: Record<string, AnimalsText> = {};
for (const [path, text] of Object.entries(files)) {
  const lang = path.match(/([^/]+)\.json$/)![1];
  const missing = list.filter((a) => !text.animals[a.id]).map((a) => a.id);
  if (missing.length) throw new Error(`animal-sounds/${lang}.json: no text for ${missing.join(', ')}`);
  texts[lang] = JSON.parse(JSON.stringify(text).replaceAll('{count}', String(list.length)));
}

/** Locales that have the page (in LOCALES order). */
export const ANIMALS_LOCALES = LOCALES.filter((l) => texts[l]);

export const animalsText = (locale: string): AnimalsText | undefined => texts[locale];

export function animalsFor(locale: string): Animal[] {
  return list.map((a) => ({
    id: a.id,
    group: a.group as Group,
    kin: a.kin ?? a.id,
    guess: a.guess ?? false,
    image: `/img/items/${a.image ?? a.id}.webp`,
    audio: `/audio/animals/${a.id}.mp3`,
    ...texts[locale].animals[a.id],
  }));
}
