// Sitemap <lastmod>: when a page's content last changed, from git. Never the build time.
// Without full history (shallow clone, no git) there is no honest date, so there is none.
import { execFileSync } from 'node:child_process';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

/** The guide links on every home page: a change here changes all home pages. */
const HOME_GUIDES = 'src/components/HomeGuides.astro';
/** The text of the animal sounds page, one file per language. */
const ANIMALS = 'src/animal-sounds';

/** Map: repo file → ISO date of the last commit that touched it. */
function contentDates() {
  const dates = new Map();
  try {
    if (git('rev-parse', '--is-shallow-repository').trim() !== 'false') {
      throw new Error('the clone is shallow (CI needs fetch-depth: 0)');
    }
    const root = git('rev-parse', '--show-toplevel').trim();
    // newest first, so the first date seen for a file is its last change
    const log = git('-C', root, 'log', '--format=@%ct', '--name-only', '--', 'src/topics', 'src/locales', ANIMALS, HOME_GUIDES);
    let date;
    for (const line of log.split('\n')) {
      if (line.startsWith('@')) date = new Date(Number(line.slice(1)) * 1000).toISOString();
      else if (line && !dates.has(line)) dates.set(line, date);
    }
  } catch (e) {
    console.warn(`[lastmod] no dates in the sitemap: ${e.message}`);
    dates.clear();
  }
  return dates;
}

/** @param {string[]} locales site locales
 *  @returns {(url: string) => string | undefined} page URL → ISO date, or undefined when unknown */
export function lastmodFromGit(locales) {
  const dates = contentDates();
  return (url) => {
    const parts = new URL(url).pathname.split('/').filter(Boolean);
    const lang = locales.includes(parts[0]) ? parts.shift() : 'en';
    const page = parts.join('/');
    const strings = `src/locales/${lang}.json`;
    // ISO dates sort as text
    if (page === '') return [dates.get(strings), dates.get(HOME_GUIDES)].filter(Boolean).sort().at(-1);
    if (page === 'guides') {
      // the hub lists every guide, so a changed guide changes the hub
      return [...dates]
        .filter(([f]) => f === strings || (f.startsWith(`src/topics/${lang}/`) && !f.includes('/_')))
        .map(([, d]) => d)
        .sort()
        .at(-1);
    }
    if (page === 'animal-sounds') return dates.get(`${ANIMALS}/${lang}.json`);
    return dates.get(`src/topics/${lang}/${page}.json`);
  };
}
