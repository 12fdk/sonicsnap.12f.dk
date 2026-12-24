// Topic (SEO guide) pages — content files in src/topics/<lang>/<slug>.json.
//
// Contract (see src/topics/en/_example.json):
// - English is the source: src/topics/en/<slug>.json. The file name IS the slug.
// - Translations: src/topics/<lang>/<slug>.json, same file name. They may omit `slug`,
//   `image` and `related` (always taken from English).
// - Files whose name starts with "_" are ignored (examples, drafts).
// - A topic is published in a locale only when that locale's file exists — non-English
//   pages never fall back to English text.
// `npm run check:topics` (scripts/check-topics.mjs) checks translations against English.
import { LOCALES } from './content';
import { fillPrice } from './price';

export interface TopicSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}
export interface TopicFaq { q: string; a: string }
export interface Topic {
  slug: string;
  image: string;
  related: string[];
  /** optional ISO date (YYYY-MM-DD) of the last real content change; used for JSON-LD dates */
  updated?: string;
  meta: { title: string; description: string };
  kicker: string;
  title: string;
  lede: string;
  sections: TopicSection[];
  faq: TopicFaq[];
  cta: { heading: string; sub: string };
}

/** Slugs that would collide with other routes. */
export const RESERVED_SLUGS = new Set(['guides', 'animal-sounds', 'img', 'audio', 'launch', '_astro', ...LOCALES]);

const files = import.meta.glob<Record<string, any>>('../topics/*/*.json', { eager: true, import: 'default' });

// raw[lang][slug] = file content
const raw: Record<string, Record<string, Record<string, any>>> = {};
for (const [path, data] of Object.entries(files)) {
  const m = path.match(/\/topics\/([^/]+)\/([^/]+)\.json$/);
  if (!m) continue;
  const [, lang, slug] = m;
  if (slug.startsWith('_')) continue;
  if (!LOCALES.includes(lang)) continue;
  (raw[lang] ??= {})[slug] = data;
}

const enRaw = raw.en ?? {};
for (const slug of Object.keys(enRaw)) {
  if (RESERVED_SLUGS.has(slug)) throw new Error(`topics: slug "${slug}" is reserved (route collision)`);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`topics: slug "${slug}" must be lowercase-kebab-case`);
}

function merge(slug: string, en: Record<string, any>, loc: Record<string, any>, lang: string): Topic {
  return fillPrice({
    ...en,
    ...loc,
    slug,
    image: en.image,
    related: en.related ?? [],
    updated: en.updated,
  } as Topic, lang);
}

// published[lang] = topics in English source order (alphabetical by slug)
const published: Record<string, Topic[]> = {};
for (const lang of LOCALES) {
  const list: Topic[] = [];
  for (const slug of Object.keys(enRaw).sort()) {
    const loc = raw[lang]?.[slug];
    if (!loc) continue;
    list.push(merge(slug, enRaw[slug], loc, lang));
  }
  published[lang] = list;
}

/** Topics published in a locale. */
export function topicsFor(locale: string): Topic[] {
  return published[locale] ?? [];
}

export function getTopic(locale: string, slug: string): Topic | undefined {
  return topicsFor(locale).find((t) => t.slug === slug);
}

/** Guides linked from the home page, in this order: the ones that get search impressions first. */
const HOME_SLUGS = [
  'apps-for-1-year-olds',
  'ad-free-apps-for-toddlers',
  'apps-for-2-year-olds',
  'animal-sounds-app-for-toddlers',
  'first-words-app-for-toddlers',
  'screen-time-for-toddlers',
];
export function homeTopics(locale: string): Topic[] {
  return HOME_SLUGS.map((s) => getTopic(locale, s)).filter((t): t is Topic => !!t);
}

/** Locales in which a topic is published (in LOCALES order). */
export function topicLocales(slug: string): string[] {
  return LOCALES.filter((l) => getTopic(l, slug));
}

/** Locales that have at least one topic, i.e. a guides hub. */
export function hubLocales(): string[] {
  return LOCALES.filter((l) => topicsFor(l).length > 0);
}

/** Related topics in the same locale: the topic's own `related` list first (those that
 *  exist in this locale), then other topics of the locale, up to `max`. */
export function relatedTopics(locale: string, topic: Topic, max = 3): Topic[] {
  const picked = topic.related
    .map((s) => getTopic(locale, s))
    .filter((t): t is Topic => !!t && t.slug !== topic.slug);
  for (const t of topicsFor(locale)) {
    if (picked.length >= max) break;
    if (t.slug !== topic.slug && !picked.includes(t)) picked.push(t);
  }
  return picked.slice(0, max);
}
