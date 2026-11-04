// FARM STEW IMPACT360 — i18n locale types & metadata

export type Locale = "en" | "fr" | "es" | "pt" | "ny";

export const LOCALES: Locale[] = ["en", "fr", "es", "pt", "ny"];

export const LOCALE_META: Record<Locale, { label: string; flag: string; name: string }> = {
  en: { label: "EN", flag: "🇬🇧", name: "English" },
  fr: { label: "FR", flag: "🇫🇷", name: "Français" },
  es: { label: "ES", flag: "🇪🇸", name: "Español" },
  pt: { label: "PT", flag: "🇵🇹", name: "Português" },
  ny: { label: "NY", flag: "🇲🇼", name: "Chichewa" },
};

// Flat string-key dictionary shape
export type Dict = Record<string, string>;
