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

export * from "./types";

const rawDictionaries: Record<Locale, Dict> = { en, fr, es, pt, ny, sw, de, zh };

const enKeys = Object.keys(en);

// Merged dictionary per locale with English fallback for missing keys.
const mergedDictionaries: Record<Locale, Dict> = {
  en,
  fr: {},
  es: {},
  pt: {},
  ny: {},
  sw: {},
  de: {},
  zh: {},
};

for (const key of enKeys) {
  const fallback = en[key] ?? "";
  mergedDictionaries.fr[key] = fr[key] ?? fallback;
  mergedDictionaries.es[key] = es[key] ?? fallback;
  mergedDictionaries.pt[key] = pt[key] ?? fallback;
  mergedDictionaries.ny[key] = ny[key] ?? fallback;
  mergedDictionaries.sw[key] = sw[key] ?? fallback;
  mergedDictionaries.de[key] = de[key] ?? fallback;
  mergedDictionaries.zh[key] = zh[key] ?? fallback;
}

export function getDict(locale: Locale): Dict {
  return mergedDictionaries[locale] ?? en;
}

export { en, fr, es, pt, ny, sw, de, zh, rawDictionaries };
