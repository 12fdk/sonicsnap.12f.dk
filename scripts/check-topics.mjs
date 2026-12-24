#!/usr/bin/env node
// Checks the topic (guide) content files in src/topics/ against the English source.
//
//   npm run check:topics                 structural problems fail; missing translations are listed
//   npm run check:topics -- --strict     a missing translation file fails too
//   npm run check:topics -- --lang de    only check one language (repeatable)
//
// Fails (exit 1) on:
//   - an English file that is not valid JSON, misses a required key, has an empty string,
//     a slug that does not match its file name, a reserved / non-kebab slug, an image that
//     is not in public/, or a `related` slug with no English topic
//   - a translation file with no English source (extra file), invalid JSON, missing keys,
//     or arrays (sections, paragraphs, bullets, faq) whose length differs from English
//   - with --strict: a missing translation file
// Warns (exit 0) on: missing translation files, meta.title > 60 chars, meta.description > 155.
// Files whose name starts with "_" are ignored (src/topics/en/_example.json is the reference).
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOPICS = join(root, 'src/topics');
const LOCALES = ['en','da','de','fr','es','nl','pl','sv','no','fi','cs','sk','hu','it','pt','el','hr','tr','ja','ko','zh','he'];
const RESERVED = new Set(['guides', 'animal-sounds', 'img', 'audio', 'launch', '_astro', ...LOCALES]);
const TITLE_MAX = 60;
const DESC_MAX = 155;

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const onlyLangs = args.flatMap((a, i) => (a === '--lang' ? [args[i + 1]] : []));

const errors = [];
const warnings = [];
const err = (f, m) => errors.push(`${f}: ${m}`);
const warn = (f, m) => warnings.push(`${f}: ${m}`);

function listJson(lang) {
  const dir = join(TOPICS, lang);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('_')).map((f) => f.slice(0, -5)).sort();
}
function load(lang, slug) {
  const f = `${lang}/${slug}.json`;
  try {
    return JSON.parse(readFileSync(join(TOPICS, f), 'utf8'));
  } catch (e) {
    err(f, `invalid JSON (${e.message})`);
    return null;
  }
}

// keys a translation must have; slug/image/related/updated come from English
const TEXT_KEYS = ['meta', 'kicker', 'title', 'lede', 'sections', 'faq', 'cta'];

/** Compare a translation's shape with English: same keys, same array lengths, non-empty strings. */
function compareShape(f, en, tr, path = '') {
  if (Array.isArray(en)) {
    if (!Array.isArray(tr)) return err(f, `${path} must be an array`);
    if (tr.length !== en.length) err(f, `${path} has ${tr.length} items, English has ${en.length}`);
    en.forEach((v, i) => { if (i < tr.length) compareShape(f, v, tr[i], `${path}[${i}]`); });
    return;
  }
  if (en && typeof en === 'object') {
    if (!tr || typeof tr !== 'object' || Array.isArray(tr)) return err(f, `${path || 'root'} must be an object`);
    for (const k of Object.keys(en)) {
      if (path === '' && !TEXT_KEYS.includes(k)) continue;
      if (!(k in tr)) err(f, `missing key ${path ? path + '.' : ''}${k}`);
      else compareShape(f, en[k], tr[k], path ? `${path}.${k}` : k);
    }
    for (const k of Object.keys(tr)) {
      if (path === '' && ['slug', 'image', 'related', 'updated'].includes(k)) continue;
      if (!(k in en)) err(f, `extra key ${path ? path + '.' : ''}${k} (not in English)`);
    }
    return;
  }
  if (typeof en === 'string' && (typeof tr !== 'string' || !tr.trim())) err(f, `${path} must be a non-empty string`);
}

function checkLengths(f, d) {
  const t = d?.meta?.title ?? '';
  const ds = d?.meta?.description ?? '';
  if ([...t].length > TITLE_MAX) warn(f, `meta.title is ${[...t].length} chars (max ${TITLE_MAX})`);
  if ([...ds].length > DESC_MAX) warn(f, `meta.description is ${[...ds].length} chars (max ${DESC_MAX})`);
}

// ---------- English source ----------
const enSlugs = listJson('en');
const en = {};
for (const slug of enSlugs) {
  const f = `en/${slug}.json`;
  const d = load('en', slug);
  if (!d) continue;
  en[slug] = d;
  if (RESERVED.has(slug)) err(f, `slug "${slug}" is reserved (route collision)`);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) err(f, 'file name must be lowercase-kebab-case (it is the slug)');
  if (d.slug !== undefined && d.slug !== slug) err(f, `"slug": "${d.slug}" does not match the file name`);
  for (const k of ['image', 'meta', 'kicker', 'title', 'lede', 'sections', 'faq', 'cta']) {
    if (!(k in d)) err(f, `missing key ${k}`);
  }
  if (typeof d.image === 'string') {
    const p = join(root, 'public', d.image);
    if (!d.image.startsWith('/') || !existsSync(p) || !statSync(p).isFile()) err(f, `image ${d.image} not found in public/`);
  }
  if (d.updated !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(d.updated)) err(f, 'updated must be YYYY-MM-DD');
  if (!d.meta?.title || !d.meta?.description) err(f, 'meta.title and meta.description are required');
  if (!d.cta?.heading || !d.cta?.sub) err(f, 'cta.heading and cta.sub are required');
  if (!Array.isArray(d.sections) || d.sections.length === 0) err(f, 'sections must be a non-empty array');
  else d.sections.forEach((s, i) => {
    if (!s.heading) err(f, `sections[${i}].heading is required`);
    if (!Array.isArray(s.paragraphs) || s.paragraphs.length === 0) err(f, `sections[${i}].paragraphs must be a non-empty array`);
    if (s.bullets !== undefined && !Array.isArray(s.bullets)) err(f, `sections[${i}].bullets must be an array`);
  });
  if (!Array.isArray(d.faq)) err(f, 'faq must be an array');
  else d.faq.forEach((q, i) => { if (!q.q || !q.a) err(f, `faq[${i}] needs q and a`); });
  checkLengths(f, d);
}
for (const slug of Object.keys(en)) {
  for (const r of en[slug].related ?? []) {
    if (!en[r]) err(`en/${slug}.json`, `related "${r}" has no English topic`);
    if (r === slug) err(`en/${slug}.json`, 'related lists the topic itself');
  }
}

// ---------- translations ----------
const missing = {};
const dirs = existsSync(TOPICS) ? readdirSync(TOPICS).filter((d) => statSync(join(TOPICS, d)).isDirectory()) : [];
for (const d of dirs) if (!LOCALES.includes(d)) err(`${d}/`, `"${d}" is not a site locale (${LOCALES.join(', ')})`);

for (const lang of LOCALES.filter((l) => l !== 'en')) {
  if (onlyLangs.length && !onlyLangs.includes(lang)) continue;
  const have = listJson(lang);
  for (const slug of have) {
    const f = `${lang}/${slug}.json`;
    if (!en[slug]) { err(f, 'extra file: no English source with this name'); continue; }
    const d = load(lang, slug);
    if (!d) continue;
    if (d.slug !== undefined && d.slug !== slug) err(f, `"slug": "${d.slug}" does not match the file name`);
    compareShape(f, en[slug], d);
    checkLengths(f, d);
  }
  const miss = Object.keys(en).filter((s) => !have.includes(s));
  if (miss.length) missing[lang] = miss;
}

// ---------- report ----------
const nEn = Object.keys(en).length;
console.log(`topics: ${nEn} English topic(s)`);
const langsShown = LOCALES.filter((l) => l !== 'en' && (!onlyLangs.length || onlyLangs.includes(l)));
const done = langsShown.map((l) => `${l} ${nEn - (missing[l]?.length ?? 0)}/${nEn}`);
console.log(`translated: ${done.join(', ')}`);
if (Object.keys(missing).length) {
  console.log(`\nmissing translation files${strict ? '' : ' (not published in that language yet)'}:`);
  for (const [l, s] of Object.entries(missing)) {
    const line = s.length === nEn ? `  ${l}: none of the ${nEn} yet` : `  ${l}: ${s.join(', ')}`;
    console.log(line);
    if (strict) errors.push(`${l}/: missing ${s.length} translation file(s)`);
  }
}
if (warnings.length) {
  console.log(`\nwarnings (${warnings.length}):`);
  for (const w of warnings) console.log(`  ${w}`);
}
if (errors.length) {
  console.log(`\nerrors (${errors.length}):`);
  for (const e of errors) console.log(`  ${e}`);
  process.exit(1);
}
console.log('\ncheck:topics OK');
