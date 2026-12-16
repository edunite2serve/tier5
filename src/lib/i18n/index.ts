// FARM STEW Tier 5 — i18n index (dictionaries + helpers)
import { wizardEn, wizardFr, wizardRn, wizardMg } from "./wizard-keys";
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
import { overridesMg } from "./overrides-mg";
import { ur } from "./ur";
import { tl } from "./tl";
import { tpi } from "./tpi";
import { bn } from "./bn";
import { rn } from "./rn";
import { settingsKeysEn, settingsKeysFr, settingsKeysRn, settingsKeysMg } from "./settings-keys";

export * from "./types";

// Base English includes the extra portal keys merged on top.
const enFull: Dict = { ...en, ...enExtra, ...settingsKeysEn, ...wizardEn };

// Raw dictionaries mapped to each supported locale.
// enExtra keys fall back to English for every locale (they are UI chrome),
// so we spread enFull as the base for every non-English locale.
const rawDictionaries: Record<Locale, Dict> = {
  en: enFull,
  rn_fr: { ...enFull, ...rn, ...fr, ...settingsKeysRn, ...wizardRn },
  mg: { ...enFull, ...mg, ...overridesMg, ...settingsKeysMg, ...wizardMg },
  tpi: enFull, // Oceania uses official English per specification
  om: { ...enFull, ...om },
  ar_ss: { ...enFull, ...ar },
  sw: { ...enFull, ...sw },
  tl: { ...enFull, ...tl },
  es: { ...enFull, ...es },
  fr: { ...enFull, ...fr, ...settingsKeysFr, ...wizardFr },
  pt: { ...enFull, ...pt },
  ar: { ...enFull, ...ar },
  bn: { ...enFull, ...bn },
  ur: { ...enFull, ...ur },
};

const enKeys = Object.keys(enFull);

// Pre-merged dictionaries with 100% key coverage.
// For each non-English locale, we skip values that are identical to the
// English base — those are "untranslated" and should fall back. For rn_fr
// (Kirundi-French), the fallback is French (fr); for all others, English.
const mergedDictionaries: Record<Locale, Dict> = { ...rawDictionaries };

for (const locale of Object.keys(rawDictionaries) as Locale[]) {
  if (locale === "en") {
    mergedDictionaries[locale] = enFull;
    continue;
  }
  const dict = rawDictionaries[locale];
  const fallback = locale === "rn_fr" ? fr : enFull;
  const merged: Dict = {};
  for (const key of enKeys) {
    const val = dict[key];
    // Use the value only if it's non-empty AND not identical to the English
    // base value (which would mean it was left untranslated). Otherwise fall
    // back to the locale's fallback dictionary, then English.
    if (val && val.trim().length > 0 && val !== enFull[key]) {
      merged[key] = val;
    } else {
      merged[key] = fallback[key] ?? enFull[key] ?? "";
    }
  }
  mergedDictionaries[locale] = merged;
}

export function getDict(locale: Locale): Dict {
  return mergedDictionaries[locale] ?? enFull;
}

export { en, enExtra, fr, es, pt, sw, om, ar, mg, ur, tl, tpi, bn, rn, rawDictionaries };
