// Fetch the Full Version in-app purchase price per site locale from App Store Connect
// and write src/data/prices.json. Run by hand (needs the `asc` CLI, logged in):
//   npm run prices
// The site text uses a {price} placeholder that src/data/price.ts fills from that file.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const IAP_ID = '6749487824'; // product 0001, "Full Version"
const PROFILE = 'sonicsnap';

// site locale -> App Store territory whose price that locale shows
const TERRITORY = {
  en: 'USA', da: 'DNK', de: 'DEU', fr: 'FRA', es: 'ESP', nl: 'NLD', pl: 'POL', sv: 'SWE',
  no: 'NOR', fi: 'FIN', cs: 'CZE', sk: 'SVK', hu: 'HUN', it: 'ITA', pt: 'PRT', el: 'GRC',
  hr: 'HRV', tr: 'TUR', ja: 'JPN', ko: 'KOR', zh: 'CHN', he: 'ISR',
};

// The currency is not in the price point; Apple charges these per territory.
const CURRENCY = {
  USA: 'USD', DNK: 'DKK', DEU: 'EUR', FRA: 'EUR', ESP: 'EUR', NLD: 'EUR', POL: 'PLN', SWE: 'SEK',
  NOR: 'NOK', FIN: 'EUR', CZE: 'CZK', SVK: 'EUR', HUN: 'HUF', ITA: 'EUR', PRT: 'EUR', GRC: 'EUR',
  HRV: 'EUR', TUR: 'TRY', JPN: 'JPY', KOR: 'KRW', CHN: 'CNY', ISR: 'ILS',
};

const asc = (...args) =>
  JSON.parse(execFileSync('asc', ['--profile', PROFILE, ...args, '--output', 'json'], { encoding: 'utf8', maxBuffer: 64 << 20 }));

// Price ids are base64url JSON: {"s": iap, "t": territory, "p": price point, ...}
const decode = (id) => {
  try { return JSON.parse(Buffer.from(id, 'base64url').toString('utf8')); } catch { return {}; }
};

// territory -> price point id, manual prices win over automatic ones
const point = {};
for (const kind of ['automatic-prices', 'manual-prices']) {
  const res = asc('iap', 'pricing', 'schedules', kind, '--schedule-id', IAP_ID, '--paginate');
  for (const row of res.data ?? []) {
    const { t, p } = decode(row.id);
    point[t] = String(p);
  }
}

const prices = {};
for (const [locale, territory] of Object.entries(TERRITORY)) {
  const p = point[territory];
  if (!p) throw new Error(`no price for ${territory} (${locale})`);
  const res = asc('iap', 'pricing', 'price-points', 'list', '--iap-id', IAP_ID, '--territory', territory, '--paginate');
  const hit = (res.data ?? []).find((row) => String(decode(row.id).p) === p);
  if (!hit) throw new Error(`price point ${p} not found for ${territory}`);
  prices[locale] = { territory, currency: CURRENCY[territory], amount: Number(hit.attributes.customerPrice) };
  console.log(`${locale.padEnd(3)} ${territory} ${prices[locale].amount} ${prices[locale].currency}`);
}

const out = { source: `App Store Connect, IAP ${IAP_ID}`, fetched: new Date().toISOString().slice(0, 10), prices };
writeFileSync('src/data/prices.json', JSON.stringify(out, null, 2) + '\n');
console.log('wrote src/data/prices.json');
