// FARM STEW IMPACT360 — i18n locale types & metadata

export type Locale = "en" | "fr" | "es" | "pt" | "ny" | "sw" | "de" | "zh";

export const LOCALES: Locale[] = ["en", "fr", "es", "pt", "ny", "sw", "de", "zh"];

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
};

// Flat string-key dictionary shape
export type Dict = Record<string, string>;
