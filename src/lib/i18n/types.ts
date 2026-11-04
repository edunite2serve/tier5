// FARM STEW IMPACT360 — i18n locale types & metadata

export type Locale =
  | "en"
  | "fr"
  | "es"
  | "pt"
  | "ny"
  | "sw"
  | "de"
  | "zh"
  | "om"
  | "ar"
  | "hi"
  | "mg"
  | "ur"
  | "pa"
  | "tl"
  | "tpi"
  | "bn"
  | "rn";

export const LOCALES: Locale[] = [
  "en",
  "fr",
  "es",
  "pt",
  "ny",
  "sw",
  "de",
  "zh",
  "om",
  "ar",
  "hi",
  "mg",
  "ur",
  "pa",
  "tl",
  "tpi",
  "bn",
  "rn",
];

export const LOCALE_META: Record<
  Locale,
  { label: string; flag: string; name: string; dir?: "rtl" }
> = {
  en: { label: "EN", flag: "🇬🇧", name: "English" },
  fr: { label: "FR", flag: "🇫🇷", name: "Français" },
  es: { label: "ES", flag: "🇪🇸", name: "Español" },
  pt: { label: "PT", flag: "🇵🇹", name: "Português" },
  ny: { label: "NY", flag: "🇲🇼", name: "Chichewa" },
  sw: { label: "SW", flag: "🇰🇪", name: "Kiswahili" },
  de: { label: "DE", flag: "🇩🇪", name: "Deutsch" },
  zh: { label: "ZH", flag: "🇨🇳", name: "中文" },
  om: { label: "OM", flag: "🇪🇹", name: "Afaan Oromoo" },
  ar: { label: "AR", flag: "🇸🇦", name: "العربية", dir: "rtl" },
  hi: { label: "HI", flag: "🇮🇳", name: "हिन्दी" },
  mg: { label: "MG", flag: "🇲🇬", name: "Malagasy" },
  ur: { label: "UR", flag: "🇵🇰", name: "اردو", dir: "rtl" },
  pa: { label: "PA", flag: "🇵🇰", name: "پنجابی", dir: "rtl" },
  tl: { label: "TL", flag: "🇵🇭", name: "Tagalog" },
  tpi: { label: "TP", flag: "🇵🇬", name: "Tok Pisin" },
  bn: { label: "BN", flag: "🇧🇩", name: "বাংলা" },
  rn: { label: "RN", flag: "🇧🇮", name: "Kirundi" },
};

// Flat string-key dictionary shape
export type Dict = Record<string, string>;
