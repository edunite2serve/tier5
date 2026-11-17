// FARM STEW IMPACT360 — i18n index (dictionaries + helpers)
import type { Dict, Locale } from "./types";
import { en } from "./en";
import { enExtra } from "./en-extra";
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

// Base English includes the extra portal keys merged on top.
const enFull: Dict = { ...en, ...enExtra };

// Raw dictionaries mapped to each supported locale.
// enExtra keys fall back to English for every locale (they are UI chrome),
// so we spread enFull as the base for every non-English locale.
const rawDictionaries: Record<Locale, Dict> = {
  en: enFull,
  rn_fr: { ...enFull, ...fr, ...rn },
  mg: { ...enFull, ...mg },
  tpi: enFull, // Oceania uses official English per specification
  om: { ...enFull, ...om },
  ar_ss: { ...enFull, ...ar },
  sw: { ...enFull, ...sw },
  tl: { ...enFull, ...tl },
  es: { ...enFull, ...es },
  fr: { ...enFull, ...fr },
  pt: { ...enFull, ...pt },
  ar: { ...enFull, ...ar },
  bn: { ...enFull, ...bn },
  ur: { ...enFull, ...ur },
};

const enKeys = Object.keys(enFull);

// Pre-merged dictionaries with 100% key coverage:
// Any key not defined in target language falls back gracefully to English,
// guaranteeing zero missing keys across the entire application.
const mergedDictionaries: Record<Locale, Dict> = { ...rawDictionaries };

for (const locale of Object.keys(rawDictionaries) as Locale[]) {
  if (locale === "en") {
    mergedDictionaries[locale] = enFull;
    continue;
  }
  const dict = rawDictionaries[locale];
  const merged: Dict = {};
  for (const key of enKeys) {
    const val = dict[key];
    merged[key] = val && val.trim().length > 0 ? val : (enFull[key] ?? "");
  }
  mergedDictionaries[locale] = merged;
}

export function getDict(locale: Locale): Dict {
  return mergedDictionaries[locale] ?? enFull;
}

export {
  en,
  enExtra,
  fr,
  es,
  pt,
  sw,
  om,
  ar,
  mg,
  ur,
  tl,
  tpi,
  bn,
  rn,
  rawDictionaries,
};
