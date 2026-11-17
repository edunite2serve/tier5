// FARM STEW IMPACT360 — i18n index (dictionaries + helpers)
import type { Dict, Locale } from "./types";
import { en } from "./en";
import { fr } from "./fr";
import { es } from "./es";
import { pt } from "./pt";
import { sw } from "./sw";
import { om } from "./om";
import { ar } from "./ar";
import { mg } from "./mg";
import { ur } from "./ur";
import { tl } from "./tl";
import { tpi } from "./tpi";
import { bn } from "./bn";
import { rn } from "./rn";

export * from "./types";

// Map each of the exact 16 user-specified languages to their complete dictionaries:
// English (African Region), English (Americas), English (Asian Region) use English dictionaries
// Kirundi-French uses Kirundi/French blended dictionary
// South Sudan uses South Sudanese Arabic/English dictionary
const rawDictionaries: Record<Locale, Dict> = {
  en_af: en,
  en_am: en,
  en_as: en,
  rn_fr: { ...rn, ...fr },
  mg,
  tpi,
  om,
  ar_ss: { ...ar },
  sw,
  tl,
  es,
  fr,
  pt,
  ar,
  bn,
  ur,
};

const enKeys = Object.keys(en);

// Generic merge: every locale gets English fallback for any missing key,
// ensuring complete stability and zero missing translations in production.
const mergedDictionaries: Record<Locale, Dict> = { ...rawDictionaries };

for (const locale of Object.keys(rawDictionaries) as Locale[]) {
  if (locale === "en_af" || locale === "en_am" || locale === "en_as") {
    mergedDictionaries[locale] = en;
    continue;
  }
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

export { en, fr, es, pt, sw, om, ar, mg, ur, tl, tpi, bn, rn, rawDictionaries };
