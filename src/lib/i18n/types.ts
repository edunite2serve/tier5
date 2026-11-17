// FARM STEW IMPACT360 — i18n locale types & metadata
// Configured strictly with the 14 official regional & national languages:
// English (African Region), English (Americas), English (Asian Region), Kirundi-French,
// Malagasy, Oceania (Tok Pisin), Oromic, South Sudan, Swahili, Tagalog (Filipino),
// Español, Français, Português, عربي, বাংলা, اردو

export type Locale =
  | "en_af" // English (African Region)
  | "en_am" // English (Americas)
  | "en_as" // English (Asian Region)
  | "rn_fr" // Kirundi-French
  | "mg"    // Malagasy
  | "tpi"   // Oceania (Tok Pisin)
  | "om"    // Oromic
  | "ar_ss" // South Sudan
  | "sw"    // Swahili
  | "tl"    // Tagalog (Filipino)
  | "es"    // Español
  | "fr"    // Français
  | "pt"    // Português
  | "ar"    // عربي
  | "bn"    // বাংলা
  | "ur";   // اردو

export const LOCALES: Locale[] = [
  "en_af",
  "en_am",
  "en_as",
  "rn_fr",
  "mg",
  "tpi",
  "om",
  "ar_ss",
  "sw",
  "tl",
  "es",
  "fr",
  "pt",
  "ar",
  "bn",
  "ur",
];

export const LOCALE_META: Record<
  Locale,
  { label: string; flag: string; name: string; dir?: "rtl" }
> = {
  en_af: { label: "EN-AF", flag: "🌍", name: "English (African Region)" },
  en_am: { label: "EN-US", flag: "🌎", name: "English (Americas)" },
  en_as: { label: "EN-AS", flag: "🌏", name: "English (Asian Region)" },
  rn_fr: { label: "RN-FR", flag: "🇧🇮", name: "Kirundi-French" },
  mg:    { label: "MG",    flag: "🇲🇬", name: "Malagasy" },
  tpi:   { label: "TPI",   flag: "🇵🇬", name: "Oceania (Tok Pisin)" },
  om:    { label: "OM",    flag: "🇪🇹", name: "Oromic" },
  ar_ss: { label: "SS",    flag: "🇸🇸", name: "South Sudan" },
  sw:    { label: "SW",    flag: "🇰🇪", name: "Swahili" },
  tl:    { label: "TL",    flag: "🇵🇭", name: "Tagalog (Filipino)" },
  es:    { label: "ES",    flag: "🇪🇸", name: "Español" },
  fr:    { label: "FR",    flag: "🇫🇷", name: "Français" },
  pt:    { label: "PT",    flag: "🇵🇹", name: "Português" },
  ar:    { label: "AR",    flag: "🇸🇦", name: "عربي", dir: "rtl" },
  bn:    { label: "BN",    flag: "🇧🇩", name: "বাংলা" },
  ur:    { label: "UR",    flag: "🇵🇰", name: "اردو", dir: "rtl" },
};

// Flat string-key dictionary shape
export type Dict = Record<string, string>;
