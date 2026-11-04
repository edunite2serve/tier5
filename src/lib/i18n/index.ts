// FARM STEW IMPACT360 — i18n index (dictionaries + helpers)
import type { Dict, Locale } from "./types";
import { en } from "./en";
import { fr } from "./fr";
import { es } from "./es";
import { pt } from "./pt";
import { ny } from "./ny";
import { sw } from "./sw";
import { de } from "./de";
import { zh } from "./zh";
import { om } from "./om";
import { ar } from "./ar";
import { hi } from "./hi";
import { mg } from "./mg";
import { ur } from "./ur";
import { pa } from "./pa";
import { tl } from "./tl";
import { tpi } from "./tpi";
import { bn } from "./bn";
import { rn } from "./rn";

export * from "./types";

const rawDictionaries: Record<Locale, Dict> = {
  en,
  fr,
  es,
  pt,
  ny,
  sw,
  de,
  zh,
  om,
  ar,
  hi,
  mg,
  ur,
  pa,
  tl,
  tpi,
  bn,
  rn,
};

const enKeys = Object.keys(en);

// Generic merge: every locale gets English fallback for any missing key,
// so translation is consistent even if a dictionary omits a key.
const mergedDictionaries: Record<Locale, Dict> = { ...rawDictionaries };

for (const locale of Object.keys(rawDictionaries) as Locale[]) {
  if (locale === "en") continue;
  const dict = rawDictionaries[locale];
  const merged: Dict = {};
  for (const key of enKeys) {
    merged[key] = dict[key] ?? en[key] ?? "";
  }
  mergedDictionaries[locale] = merged;
}

export function getDict(locale: Locale): Dict {
  return mergedDictionaries[locale] ?? en;
}

export { en, fr, es, pt, ny, sw, de, zh, om, ar, hi, mg, ur, pa, tl, tpi, bn, rn, rawDictionaries };
