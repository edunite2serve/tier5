// FARM STEW IMPACT360 — browser language auto-detection banner & offline cache indicator
import { useEffect, useState } from "react";
import { useTranslation } from "@/lib/i18n-provider";
import { LOCALE_META } from "@/lib/i18n/types";
import { Check, X, WifiOff, RefreshCw, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LanguageDetectionBanner() {
  const { detectedLocale, acceptDetected, dismissDetection, t, locale } = useTranslation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted || !detectedLocale) return null;
  const meta = LOCALE_META[detectedLocale] ?? LOCALE_META.en;
  const currentMeta = LOCALE_META[locale] ?? LOCALE_META.en;

  return (
    <div className="fixed inset-x-0 top-0 z-[60] flex justify-center px-3 pt-3 sm:px-4 sm:pt-4">
      <div className="animate-in fade-in slide-in-from-top-4 w-full max-w-2xl rounded-xl border border-primary/30 bg-background/95 p-3 shadow-lg backdrop-blur sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-lg bg-primary/10 p-2">
              <Globe className="h-4 w-4 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">{t("detect.bannerTitle")}</p>
              <p className="text-xs text-muted-foreground">
                {t("detect.bannerDesc", { language: meta.name })}
              </p>
              <p className="mt-1 text-[11px] font-medium uppercase tracking-wide text-primary">
                {t("detect.detected")}: {meta.flag} {meta.name} · {t("lang.label")}:{" "}
                {currentMeta.flag} {currentMeta.name}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button size="sm" onClick={acceptDetected} className="h-8 gap-1.5">
              <Check className="h-3.5 w-3.5" />
              {t("detect.useLanguage", { language: meta.name })}
            </Button>
            <Button size="sm" variant="ghost" onClick={dismissDetection} className="h-8 gap-1.5">
              <X className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {t("detect.keepCurrent", { language: currentMeta.name })}
              </span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OfflineCacheIndicator() {
  const { offlineReady, offlineCachedAt, refreshOfflineCache, t, locale } = useTranslation();
  const [mounted, setMounted] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return null;
  const meta = LOCALE_META[locale] ?? LOCALE_META.en;

  function handleRefresh() {
    setRefreshing(true);
    refreshOfflineCache();
    setTimeout(() => setRefreshing(false), 800);
  }

  const cachedLabel = offlineCachedAt
    ? t("offline.cachedAt", {
        date: new Date(offlineCachedAt).toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      })
    : t("offline.caching");

  return (
    <div className="flex items-center gap-2 rounded-lg border border-border/60 bg-muted/40 px-2.5 py-1.5">
      <WifiOff
        className={`h-3.5 w-3.5 ${offlineReady ? "text-primary" : "text-muted-foreground"}`}
      />
      <div className="hidden flex-col leading-tight sm:flex">
        <span className="text-[11px] font-semibold text-foreground">
          {offlineReady ? t("offline.ready") : t("offline.caching")} · {meta.name}
        </span>
        <span className="text-[10px] text-muted-foreground">{cachedLabel}</span>
      </div>
      <button
        onClick={handleRefresh}
        className="ml-1 rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        title={t("offline.refresh")}
        aria-label={t("offline.refresh")}
      >
        <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
      </button>
    </div>
  );
}
