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

// Raw dictionaries mapped to each supported locale
const rawDictionaries: Record<Locale, Dict> = {
  en,
  rn_fr: { ...en, ...fr, ...rn },
  mg: { ...en, ...mg },
  tpi: en, // Oceania uses official English per specification
  om: { ...en, ...om },
  ar_ss: { ...en, ...ar },
  sw: { ...en, ...sw },
  tl: { ...en, ...tl },
  es: { ...en, ...es },
  fr: { ...en, ...fr },
  pt: { ...en, ...pt },
  ar: { ...en, ...ar },
  bn: { ...en, ...bn },
  ur: { ...en, ...ur },
};

const enKeys = Object.keys(en);

// Pre-merged dictionaries with 100% key coverage:
// Any key not defined in target language falls back gracefully to English,
// guaranteeing zero missing keys across the entire application.
const mergedDictionaries: Record<Locale, Dict> = { ...rawDictionaries };

for (const locale of Object.keys(rawDictionaries) as Locale[]) {
  if (locale === "en") {
    mergedDictionaries[locale] = en;
    continue;
  }
  const dict = rawDictionaries[locale];
  const merged: Dict = {};
  for (const key of enKeys) {
    const val = dict[key];
    merged[key] = val && val.trim().length > 0 ? val : (en[key] ?? "");
  }
  mergedDictionaries[locale] = merged;
}

export function getDict(locale: Locale): Dict {
  return mergedDictionaries[locale] ?? en;
}

export { en, fr, es, pt, sw, om, ar, mg, ur, tl, tpi, bn, rn, rawDictionaries };
