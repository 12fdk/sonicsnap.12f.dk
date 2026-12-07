// The Full Version price per locale, from src/data/prices.json (written by `npm run prices`
// from App Store Connect). Site text writes {price}; fillPrice() swaps in the local price.
import data from './prices.json';

const TAG: Record<string, string> = {
  en: 'en-US', da: 'da-DK', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', nl: 'nl-NL', pl: 'pl-PL',
  sv: 'sv-SE', no: 'nb-NO', fi: 'fi-FI', cs: 'cs-CZ', sk: 'sk-SK', hu: 'hu-HU', it: 'it-IT',
  pt: 'pt-PT', el: 'el-GR', hr: 'hr-HR', tr: 'tr-TR', ja: 'ja-JP', ko: 'ko-KR', zh: 'zh-CN',
  he: 'he-IL',
};

const prices: Record<string, { currency: string; amount: number }> = data.prices;

export function priceFor(locale: string): string {
  const p = prices[locale] ?? prices.en;
  const digits = Number.isInteger(p.amount) ? 0 : 2;
  return new Intl.NumberFormat(TAG[locale] ?? 'en-US', {
    style: 'currency', currency: p.currency, minimumFractionDigits: digits, maximumFractionDigits: digits,
  }).format(p.amount);
}

/** Deep copy of `value` with every "{price}" replaced by the locale's price. */
export function fillPrice<T>(value: T, locale: string): T {
  const price = priceFor(locale);
  const walk = (v: any): any =>
    typeof v === 'string' ? v.replaceAll('{price}', price)
    : Array.isArray(v) ? v.map(walk)
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]))
    : v;
  return walk(value);
}
