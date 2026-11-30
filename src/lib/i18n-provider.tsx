// FARM STEW IMPACT360 — i18n provider & useTranslation hook
// Features: browser language auto-detection with one-click confirmation,
// offline caching of the active dictionary for low-bandwidth field enumerators.
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { LOCALES, LOCALE_META, getDict, type Dict, type Locale } from "./i18n";

interface I18nContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  dict: Dict;
  // Browser language auto-detection
  detectedLocale: Locale | null;
  detectionDismissed: boolean;
  dismissDetection: () => void;
  acceptDetected: () => void;
  // Offline cache status
  offlineReady: boolean;
  offlineCachedAt: string | null;
  refreshOfflineCache: () => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const STORAGE_KEY = "farmstew.locale";
const DETECT_KEY = "farmstew.locale.detected";
const CACHE_PREFIX = "farmstew.dict.cache.";
const CACHE_META_KEY = "farmstew.dict.cache.meta";

function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (LOCALES as string[]).includes(v);
}

// Map a BCP-47 / navigator.language tag to the closest supported Locale.
function matchBrowserLanguage(tag: string | undefined): Locale | null {
  if (!tag) return null;
  const lower = (tag ?? "").toLowerCase();
  const base = lower.split("-")[0] ?? "";

  // Direct locale code match
  if (isLocale(lower)) return lower as Locale;

  // Region / language mapping to supported locales
  const map: Record<string, Locale> = {
    en: "en",
    fr: "fr",
    es: "es",
    pt: "pt",
    sw: "sw",
    ar: "ar",
    bn: "bn",
    ur: "ur",
    tl: "tl",
    fil: "tl",
    mg: "mg",
    om: "om",
    or: "om",
    rn: "rn_fr",
    run: "rn_fr",
    tpi: "tpi",
  };
  return base ? (map[base] ?? null) : null;
}

// Persist the active dictionary to localStorage for offline field use.
function cacheDictionary(locale: Locale, dict: Dict): string {
  if (typeof window === "undefined") return "";
  try {
    window.localStorage.setItem(CACHE_PREFIX + locale, JSON.stringify(dict));
    const iso = new Date().toISOString();
    const meta: Record<string, string> = {};
    const existing = window.localStorage.getItem(CACHE_META_KEY);
    if (existing) {
      try {
        Object.assign(meta, JSON.parse(existing));
      } catch {
        /* ignore */
      }
    }
    meta[locale] = iso;
    window.localStorage.setItem(CACHE_META_KEY, JSON.stringify(meta));
    return iso;
  } catch {
    return "";
  }
}

function readCachedAt(locale: Locale): string | null {
  if (typeof window === "undefined") return null;
  try {
    const meta = window.localStorage.getItem(CACHE_META_KEY);
    if (!meta) return null;
    const parsed = JSON.parse(meta) as Record<string, string>;
    return parsed[locale] ?? null;
  } catch {
    return null;
  }
}

function readCachedDict(locale: Locale): Dict | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CACHE_PREFIX + locale);
    if (!raw) return null;
    return JSON.parse(raw) as Dict;
  } catch {
    return null;
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [detectedLocale, setDetectedLocale] = useState<Locale | null>(null);
  const [detectionDismissed, setDetectionDismissed] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const [offlineCachedAt, setOfflineCachedAt] = useState<string | null>(null);

  // Initial load: restore stored locale, detect browser language, hydrate offline cache.
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "en_af" || stored === "en_am" || stored === "en_as") {
        setLocaleState("en");
        localStorage.setItem(STORAGE_KEY, "en");
      } else if (isLocale(stored)) {
        setLocaleState(stored);
      }

      // Browser language auto-detection — only on first visit (no stored preference).
      const alreadyDetected = localStorage.getItem(DETECT_KEY);
      if (!stored && !alreadyDetected) {
        const langs = navigator.languages ?? [navigator.language];
        let matched: Locale | null = null;
        for (const l of langs) {
          matched = matchBrowserLanguage(l);
          if (matched && matched !== "en") break;
        }
        if (matched && matched !== "en") {
          setDetectedLocale(matched);
        }
        // Mark detection as performed so it doesn't re-prompt every visit.
        localStorage.setItem(DETECT_KEY, "1");
      }
    } catch {
      /* ignore */
    }
  }, []);

  // Hydrate offline cache status for the active locale.
  useEffect(() => {
    const cached = readCachedDict(locale);
    setOfflineReady(!!cached);
    setOfflineCachedAt(readCachedAt(locale));
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    setDetectedLocale(null);
    try {
      localStorage.setItem(STORAGE_KEY, l);
      localStorage.setItem(DETECT_KEY, "1");
    } catch {
      /* ignore */
    }
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("lang", l);
      document.documentElement.dir = LOCALE_META[l]?.dir ?? "ltr";
    }
  }, []);

  const dismissDetection = useCallback(() => {
    setDetectionDismissed(true);
    setDetectedLocale(null);
    try {
      localStorage.setItem(DETECT_KEY, "1");
    } catch {
      /* ignore */
    }
  }, []);

  const acceptDetected = useCallback(() => {
    if (detectedLocale) {
      setLocale(detectedLocale);
    }
  }, [detectedLocale, setLocale]);

  const refreshOfflineCache = useCallback(() => {
    const dict = getDict(locale);
    const iso = cacheDictionary(locale, dict);
    setOfflineReady(true);
    setOfflineCachedAt(iso || readCachedAt(locale));
  }, [locale]);

  // Auto-cache the active dictionary whenever the locale changes (best-effort).
  useEffect(() => {
    const dict = getDict(locale);
    const iso = cacheDictionary(locale, dict);
    if (iso) {
      setOfflineReady(true);
      setOfflineCachedAt(iso);
    }
  }, [locale]);

  const dict = useMemo(() => getDict(locale), [locale]);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      // Missing keys return "" (not the raw key) so `t(key) || "Default"` works.
      let str = dict[key] ?? "";
      if (str && vars) {
        for (const [k, v] of Object.entries(vars)) {
          str = str.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
        }
      }
      return str;
    },
    [dict],
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      t,
      dict,
      detectedLocale,
      detectionDismissed,
      dismissDetection,
      acceptDetected,
      offlineReady,
      offlineCachedAt,
      refreshOfflineCache,
    }),
    [
      locale,
      setLocale,
      t,
      dict,
      detectedLocale,
      detectionDismissed,
      dismissDetection,
      acceptDetected,
      offlineReady,
      offlineCachedAt,
      refreshOfflineCache,
    ],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useTranslation() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useTranslation must be used within I18nProvider");
  return ctx;
}
