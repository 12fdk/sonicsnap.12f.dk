# SonicSnap landing — design decisions

> Every design choice for the SonicSnap landing page, with the reason and the
> evidence behind it. Site: Astro, static, GitHub Pages-ready at `sonicsnap.12f.dk`.
> Brand kept from the app (`ios/SonicSnap/Launch/FoxSplash.swift`), not redrawn.

## 0. The brief, as read

- **Subject:** SonicSnap — an ad-free, pay-once first-words app for toddlers 1–2 (Made
  for Kids, 5 & under). iOS App Store app by 12F.
- **Audience:** parents and guardians of 1–2 year olds — the buyers and gatekeepers.
  Per `app-marketing-context.md` (Made for Kids constraint) **all marketing is
  parent-facing**; the child is never the marketing audience.
- **One action:** download the app on the App Store
  (`https://apps.apple.com/app/sonicsnap-toddler-learning/id6739737364`).
- **Reach:** every country → the page ships in the app's 24 locales, each its own
  URL, canonical, `hreflang` and og tags.
- **The app is real:** 10 categories, 137 items, real sounds + real video clips,
  TTS narration in the device language, Pets permanently free, one-time Full Version
  IAP (no subscription), Family Sharing, offline cache, parental gate.

### Subject inventory (only this client has these)

1. The fox on teal — the brand mark, `SonicSnap_fox_teal_1024.png` (1024²).
2. Brand palette from the launch splash: teal `#1F8983`, teal dark `#125C58`,
   orange `#F26B21`, cream `#FBF3E0`, sun yellow `#FFC21A`, blush `#F5B396`,
   ink `#12141A`.
3. The real content catalog (`ContentSnapshot/content-snapshot.json`): 10 named
   categories (Pets, Wild Animals, Vehicles, Sport, Items, Instruments, Places,
   Farm Animals, Sea Animals, Fantasy), 137 named items, each with a 1024²
   illustration (`snapshot-image-*.dat`, HEIC) and 20-language titles.
4. A launch film (`LaunchFilm.mp4`, 2.6 s fox splash) — an honest moving picture.
5. "Pets is free, always" — the permanent-free wedge no competitor has.
6. 24 languages including RTL (Arabic, Hebrew) — rare at this price point.
7. One-time price, no subscription, Family Sharing — the pay-off of the trust story.
8. A parental gate with a math challenge — a real product fact parents should know.
9. Offline support — the "quiet afternoon / plane / train" moment.
10. Made for Kids compliance (no account, PII-free analytics) — the trust claim.

## 1. Direction: "Colour chapters" (tasteskill v2)

Dealt with `draw.mjs` (seed 1142161248, sector `consumer-app`, tone `playful`,
`--keep palette,type`, `--have product-ui`). Three directions dealt:
`loud-flat-poster`, `colour-chapters`, `borrowed-category`.

**Chosen: `colour-chapters`** — every section is a chapter with its own flat
colour, floor to ceiling; the page reads like posters hung in a row, held together
by one typeface and one grid.

Why this one carries the subject: the app's *content* is categorical by nature —
Pets, Vehicles, Wild Animals, Sea Animals… — each category in the app has its own
character and colour energy. Chapters with one colour each let the page be *about
the categories* without a card grid: the proof band lists the languages, the
showcase shows the real app, the features rows each carry a real item picture.
- `loud-flat-poster` (street-poster directness) was rejected: its ultra-heavy
  11–15vw stacked type would fight the calm, trustworthy tone parents of
  1-year-olds need, and "cut-out photos tilted 3–6°" reads as a toy ad — closer
  to the child-directed look the Made for Kids constraint pushes us away from.
- `borrowed-category` (sell the app like a streetwear drop) was rejected: a
  toddler app sold like a sneaker drop mis-sells trust; the buyer's job is to
  feel it is safe, not exciting-to-consume.

**Redraws** (each with a stated reason, per the skill):
- `section:features` → `features-pinned-heading-passing-rows`: the dealt
  "Sentences with switches" wants live product toggles, which a landing page
  cannot honestly provide (there is no product UI to toggle). The passing-rows
  layout instead shows, per capability, a real item picture + a short list —
  which is true of the app (each row lists real categories/behaviours).
- `section:cta` → `cta-object-returns`: the dealt "first step, already open"
  wants the product's create dialog; an app store landing has no dialog. The
  icon (the subject's own object) returns, large, next to the download action —
  an honest close for an app page.
- `section:proof` kept (`names-off-both-edges`) but the names are the **24
  language names in the visitor's own language** — the live, true content the
  band wants, and the strongest differentiator.
- `section:showcase` kept as geometry (an index of names + a large stage on the
  right) but the "output" is a **faithful HTML reconstruction of the app's
  front page** (`data-ui`), with the real category names and real item
  pictures, not a fake screenshot.

**The idea sentence** (step 4): *On this page, the app's ten categories — each
with its own picture and its own sound — become the colour chapters of the page
itself.* Competitor test: Sago Mini has characters and a world, not "ten
categories, each a chapter, each with real sounds and 24 languages"; Khan
Academy Kids is an ecosystem, not chapters of sound. The sentence holds.

**The one live thing:** the showcase is interactive — tapping a category name
switches the stage's contents (real item grid + names) with a short crossfade.
It uses real content, works with a thumb, has a plain (no-JS) fallback (the
first category is visible), and never blocks reading.

## 2. Brand kept (not redrawn)

- **Colours** — from `FoxSplash.swift` + `creative.py` (the app's own marketing
  ground colours). Mapped onto token roles:
  - ground `--bg` = cream `#FBF3E0` (warm, toy-like, matches the icon's ground)
  - ink `--ink` = `#12141A` (the app's own ink)
  - accent `--accent` = teal `#1F8983` (brand primary; the App Store button is
    teal, not black — a deliberate deviation from the App Store convention,
    justified: brand consistency for a kids app beats store chrome)
  - chapter fields: sun `#FFC21A`, blush `#F5B396`, teal `#1F8983`,
    teal dark `#125C58`, cream (ground), orange `#F26B21` (rare, for the CTA
    band and the free-Pets highlight)
  - each field gets a per-field ink (ink or cream) for contrast ≥ 4.5:1, checked
    at build time by `inspect.mjs`.
  - No gradients, no tints between fields — the hard edge is the look.
- **Type** — the app uses the SF system font with `.rounded` design (the wordmark
  and the parental gate both use rounded). The web equivalent is **Nunito**
  (self-hosted via `@fontsource/nunito`): a rounded humanist grotesk, one family
  in two roles — display (800, tracking −0.03em, leading 0.95) and text
  (400/600, leading 1.5). Nunito is a *better cut of the same character* (the
  brand's rounded friendliness), not a second face. No monospace, no serif.
- **Mark** — the real 1024² icon PNG: favicon (`/favicon.ico` 32/48/64 +
  `icon.png`), hero mosaic tile, CTA "object returns" large, footer tile.
- **Item pictures** — the app's own `snapshot-image-*.dat` (HEIC, 1024²),
  converted to square 400² PNGs under `public/img/items/` for the hero mosaic,
  the features rows and the showcase stage. These are the product's real
  content, not stock: they satisfy the "real pictures" floor (26 raster images
  on the page).

## 3. Imagery decisions (order of preference per tasteskill step 6.4)

1. **The project's own** — all imagery on the page is the product's own: the
   icon, the item illustrations, and a faithful HTML app UI.
2. **One moving picture** — the app's own `LaunchFilm.mp4` (2.6 s fox splash)
   plays as a muted, looping `<video>` in the hero mosaic's photo cell, with a
   poster frame (`/img/icon.png`-derived) and `prefers-reduced-motion` fallback
   (video hidden, poster shown). It is the subject's real launch film, not a
   found clip.
3. **No found pictures** — the open-collections route was *not* used: a toddler
   app has its own complete picture set, and found "toddler" photos would imply
   the product is about real children (a privacy/branding risk the owner
   explicitly avoids). No `assets.mjs` calls; nothing to credit.
4. **No generated pictures** — nothing generated stands in for the product.

## 4. Section plan (the argument, section by section)

| # | Section (chapter colour) | Claim | Proof | Blueprint |
|---|---|---|---|---|
| 1 | Header (cream) | who + nav + download | — | plain bar: wordmark, 3 links, one action |
| 2 | Hero / intro mosaic (cream ground, teal+sun+blush tiles, launch film) | "A little screen. A lot of first words." — what it is, for whom, one sentence of trust | standfirst + 100-word lede on why it's different | `intro` statement tiles (dealt) |
| 3 | Features (teal field) | four capabilities, each true | real item picture per row; lists state real behaviours | `features` pinned heading, passing rows (redrawn) |
| 4 | Showcase / inside the app (sun field) | "this is the real app" | interactive category index + real item grid (HTML `data-ui`) | `showcase` output index, live sheet (kept) |
| 5 | Pricing (cream) | one payment, yours forever; what's free vs unlocked | the real Free/Full Version split, no invented price | built as a two-field board (not a pricing blueprint: no real price number exists in copy — prices vary by country; the app shows its own price) |
| 6 | Proof band (teal dark) | the app speaks 24 languages | the 24 language names, in the visitor's language, running off both edges | `proof` names off both edges (kept) |
| 7 | FAQ (blush field) | the 7 real parent questions | real answers, no invented stats | `faq` accordion of filled tiles (kept) |
| 7b | Guides (cream) | help for parents, in their language | six guide cards (`TopicCards`, compact) + a link to the hub | the related-guides chapter from the topic pages |
| 8 | CTA (orange field) | download now, free, what happens after | icon returns large + App Store button + age/trust line | `cta` object returns (redrawn) |
| 9 | Footer (cream + ink + teal tiles) | who, where, legal, language switch | real links, mailto, © | `footer` of tiles (kept) |

Ordering = the buyer's journey: what → why I can trust it → what's inside →
what it costs → proof of reach (languages) → doubts (FAQ) → act → who you are.

## 5. i18n / reach

- 24 locales: the app's 24 App Store markets. Locales collapse to 23 pages:
  `ja`, `ko`, `zh` cover the single-script CJK markets (the app itself uses
  `ja`, `ko`, `zh-Hans` as one locale each — the App Store metadata has one
  `ja`/`ko` folder each; `zh-Hans` is one market to Apple).
- URL shape: `/`, `/de/`, `/fr/`… (default = English at `/`, per Astro
  conventional i18n). `trailingSlash: 'always'`, `base` stays `/` because the
  final domain is `sonicsnap.12f.dk` (the repo is *named* `sonicsnap.12f.dk`,
  but the site is served at the domain root, not a `/repo` path).
- Every page gets: unique `<title>`/description in that language, canonical to
  its own URL, `hreflang` to all 24 + `x-default`, og/twitter tags with a
  per-language og image, `lang`/`dir` (RTL for `ar`, `he`), JSON-LD
  (`MobileApplication` on home; `Article` + `FAQPage` + `BreadcrumbList` on guide pages,
  `CollectionPage` + `BreadcrumbList` on the guides hub).
- Sitemap: `@astrojs/sitemap` emits all 23 URLs; the `ar`/`he` pages are
  crawlable with `dir=rtl`.
- Copy: `src/locales/<lang>.json` per language (the EN source is the single
  source of truth; machine translation of the EN deck, then per-language
  sanity review of the headline and the CTA — the two lines a visitor reads
  first — with the language's real name of the app kept verbatim from the App
  Store metadata `fastlane/metadata/<locale>/name.txt` where one exists).

## 6. Accessibility and motion (the floor)

- All fields pass WCAG 4.5:1 ink-on-field (checked by `inspect.mjs`).
- One `h1` per page (the hero slogan line). The rest are `h2`/`h3`.
- The interactive showcase is keyboard-operable (real `<button>`s, focusable,
  `aria-pressed`), with a no-JS fallback (first category rendered server-side).
- Motion: section entrance (rise 16px + opacity, staggered 60–90 ms, once),
  hover/press on every control, the launch-film loop, the proof band's slow
  translate. All `transform`/`opacity` only; every move has a
  `prefers-reduced-motion` fallback (content visible, travel dropped). The hero
  has no entrance animation (first screen visible at once).
- Skip link, visible focus, `alt` text in the page language, `width`/`height`
  on every image, no `loading=lazy` on the hero's film/poster.
- No cookies, no cookie banner (Made for Kids / privacy-first brand). Visits and App Store
  clicks are counted with the owner's own cookieless Umami; every App Store link goes
  through `src/lib/store-link.ts` (Umami event + App Store campaign parameters).

## 7. Build / deploy (GitHub Pages-ready now, one-line flip later)

- Astro static build, no framework, no Tailwind. `src/styles/main.css` (tokens.css + base.css + components/*.css) starts
  from tasteskill `assets/base.css` (token names kept).
- `.github/workflows/deploy.yml` (from the website-mirror template) builds on
  push to `main` and deploys to `actions/deploy-pages`.
- `public/_headers` (security headers) — used when served behind the owner's
  CDN/Pages config; harmless on vanilla GH Pages.
- The repo will be `github.com/12fdk/sonicsnap.12f.dk` (public), the site at
  `https://sonicsnap.12f.dk`. For local dev: `npm run dev`; build: `npm run build`.
- **Local git only for now** (the repo is initialized at `/workspace/sonicsnap.12f.dk`);
  the remote is added when the owner publishes.

## 7b. Guides (topic pages) — same system, longer reading

- Routes: `/<slug>/` + `/<lang>/<slug>/` (one JSON file per topic and language in
  `src/topics/<lang>/`), hub at `/guides/` + `/<lang>/guides/`. A page exists only in
  the languages that have the file; canonical/hreflang/sitemap/language switcher follow.
- Chapters, in order: sun page head (breadcrumb, kicker chip, H1, lede, StoreBadge, the
  item picture as a tappable ToyTile) → cream body (text column lined up with the H1, a
  sticky "In this guide" contents card lined up with the picture; an inline teal-dark App
  Store tile after the middle section) → blush FAQ (the landing's Faq) → cream related
  cards (toy edge, no shadow) → teal-dark Cta band.
- Article measure: head + body share a centred 72rem measure so wide screens stay
  balanced; the text column is max 46rem.
- All styles in `src/styles/components/page.css`; logical properties, so Hebrew mirrors.

## 7c. Animal sounds (free soundboard)

- Routes: `/animal-sounds/` + `/<lang>/animal-sounds/` for the languages with a file in
  `src/animal-sounds/`. Same slug in every language: the language switcher and the sitemap's
  hreflang groups match pages by path. Animals and sound sources: `src/data/animal-sounds.json`;
  media: `uv run scripts/export-animal-sounds.py`.
- Chapters: sun head (copy + the four pets, so there is something to tap on the first screen) →
  cream farm → blush wild → cream sea → teal-dark guessing game → cream facts → blush FAQ → Cta.
  12, 18 and 6 animals per group: 2, 3 and 6 columns always fill the last row.
- A new tap stops the sound before it (`data-sound-solo`): clips are up to 4.5 s, and two animals
  at once make both hard to recognise. Everywhere else quick taps overlap.
- A playing tile turns orange (state without motion) and its picture bobs (only when motion is
  allowed). The speaker badges on the board do not pulse: 40 of them would be noise.
- Left out on purpose: animals whose sound in the app is AI-generated, silent, unrecognisable or
  odd (fox, wolf, giraffe, monkey, donkey, seal, …). The page never says "real recording".

## 8. What is deliberately NOT on the page (and why)

- **No invented price.** The Full Version price varies by country and is only
  real inside the App Store; a fake "$4.99" would be a false claim. The page
  says "one-time purchase" and shows the app's own price at purchase.
- **No fake reviews or stats.** The app has ~3 reviews; quoting them as
  social proof would misrepresent volume. The proof band is the *languages*,
  which is real and unimpeachable.
- **No account / email form.** Made for Kids + no backend on a static site;
  the only action is the App Store link.
- **No third-party fonts or CDNs.** Everything self-hosted; one request, no
  cookie banner, no third party in a kids brand.
- **No keyword-stuffing meta.** The description is a real sentence in each
  language; the app's keyword field lives in App Store Connect, not here.

## 9. Open items (honest, to report at the end)

- The Full Version price line is per-country; if the owner wants a single
  number shown, it must come from `asc` (the analytics rule keeps us off it).
- CJK `lang` attributes use `ja`/`ko`/`zh-Hans` per the app's own metadata
  folders; `zh` serves the Simplified-Chinese market.
- The showcase's app UI is a faithful HTML reconstruction from the real
  catalog (names, counts, pictures) — it is marked `data-ui` so the inspector
  treats its borders as the product's own, not the page's.
- The launch film is 2.6 s / 2.7 MB; it is the only raster-heavy asset and is
  the hero poster's source. If the owner prefers zero video on the page, the
  poster frame alone is an approved fallback.
