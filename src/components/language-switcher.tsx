// FARM STEW IMPACT360 — Language switcher dropdown
// Clean, professional design: no globe icons, single English option, instant full-site translation
import { Check, ChevronDown } from "lucide-react";
import { useTranslation } from "@/lib/i18n-provider";
import { LOCALES, LOCALE_META, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, t } = useTranslation();
  const current = LOCALE_META[locale] ?? LOCALE_META.en;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            "h-9 gap-2 px-3 text-sm font-medium border-border/60 hover:bg-muted/80 bg-background/80 backdrop-blur-sm shadow-xs",
            className,
          )}
          aria-label={t("lang.switch")}
          title={t("lang.label")}
        >
          <span className="text-base leading-none select-none">{current.flag}</span>
          <span className="font-semibold text-foreground text-xs tracking-wide">
            {current.label}
          </span>
          <span className="hidden sm:inline text-xs text-muted-foreground font-normal">
            ({current.name})
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground ml-0.5 opacity-70" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-56 max-h-[380px] overflow-y-auto p-1.5 shadow-lg border-border/80"
      >
        {LOCALES.map((l: Locale) => {
          const meta = LOCALE_META[l];
          const active = l === locale;
          return (
            <DropdownMenuItem
              key={l}
              onClick={() => setLocale(l)}
              className={cn(
                "flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-md cursor-pointer text-sm transition-colors",
                active
                  ? "bg-primary/10 text-primary font-semibold"
                  : "text-foreground hover:bg-muted/80",
              )}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-base leading-none select-none">{meta.flag}</span>
                <div className="flex flex-col min-w-0">
                  <span className="text-sm leading-tight truncate">{meta.name}</span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                    {meta.label}
                  </span>
                </div>
              </div>
              {active && <Check className="h-4 w-4 text-primary shrink-0" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
