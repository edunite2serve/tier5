// FARM STEW IMPACT360 — Language switcher dropdown
import { useState } from "react";
import { Check, Globe, ChevronDown } from "lucide-react";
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
  const [open] = useState(false);

  void open;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn("gap-1.5 px-2", className)}
          aria-label={t("lang.switch")}
          title={t("lang.label")}
        >
          <Globe className="h-4 w-4" />
          <span className="text-xs font-bold">{LOCALE_META[locale].flag}</span>
          <span className="hidden sm:inline text-xs font-bold uppercase tracking-wide">
            {LOCALE_META[locale].label}
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[180px]">
        {LOCALES.map((l: Locale) => {
          const meta = LOCALE_META[l];
          const active2 = l === locale;
          return (
            <DropdownMenuItem
              key={l}
              onClick={() => setLocale(l)}
              className={cn(
                "flex items-center justify-between gap-3",
                active2 && "bg-primary/10 text-primary",
              )}
            >
              <span className="flex items-center gap-2.5">
                <span className="text-base leading-none">{meta.flag}</span>
                <span className="flex flex-col">
                  <span className="text-sm font-semibold leading-tight">{meta.name}</span>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {meta.label}
                  </span>
                </span>
              </span>
              {active2 && <Check className="h-4 w-4 text-primary" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
