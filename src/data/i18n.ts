// Per-locale dictionaries, imported at build time (Astro 7 static: no runtime locals).
import en from '../locales/en.json';
import da from '../locales/da.json';
import de from '../locales/de.json';
import fr from '../locales/fr.json';
import es from '../locales/es.json';
import nl from '../locales/nl.json';
import pl from '../locales/pl.json';
import sv from '../locales/sv.json';
import no from '../locales/no.json';
import fi from '../locales/fi.json';
import cs from '../locales/cs.json';
import sk from '../locales/sk.json';
import hu from '../locales/hu.json';
import it from '../locales/it.json';
import pt from '../locales/pt.json';
import el from '../locales/el.json';
import hr from '../locales/hr.json';
import tr from '../locales/tr.json';
import ja from '../locales/ja.json';
import ko from '../locales/ko.json';
import zh from '../locales/zh.json';
import he from '../locales/he.json';

import { fillPrice } from './price';

export const DICTS: Record<string, Record<string, any>> = {
  en, da, de, fr, es, nl, pl, sv, no, fi, cs, sk, hu, it, pt, el, hr, tr, ja, ko, zh, he,
};

export function tFor(code: string): Record<string, any> {
  return fillPrice(DICTS[code] ?? en, DICTS[code] ? code : 'en');
}
