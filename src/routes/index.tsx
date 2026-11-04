import { createFileRoute, Link } from "@tanstack/react-router";
import { FARM_STEW_LOGO_URL } from "@/lib/export-document";
import { LandingProposalForm } from "@/components/landing-proposal-form";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, Globe, LogIn, Sun, Moon } from "lucide-react";
import { useTranslation } from "@/lib/i18n-provider";
import { useTheme } from "@/lib/theme";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FARM STEW Program Management & Proposal System" },
      {
        name: "description",
        content: "Digitised FARM STEW Three-Year Programme Proposal & Community Management System.",
      },
      { property: "og:title", content: "FARM STEW Program Management & Proposal System" },
      {
        property: "og:description",
        content: "Digitised FARM STEW Three-Year Programme Proposal & Community Management System.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  const { t } = useTranslation();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur">
        <div className="container max-w-7xl mx-auto flex h-20 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src={FARM_STEW_LOGO_URL}
              alt="FARM STEW Logo"
              className="h-12 w-auto object-contain"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-xl font-black tracking-tight text-primary uppercase block leading-tight">
                  {t("brand.farmstew")}
                </span>
                <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary uppercase tracking-wide">
                  {t("brand.impact360")}
                </span>
              </div>
              <span className="text-xs text-muted-foreground font-medium hidden sm:inline">
                {t("brand.tagline")}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher />
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="h-9 w-9 text-muted-foreground hover:text-foreground"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Badge
              variant="outline"
              className="hidden md:flex gap-1.5 py-1 px-3 border-primary/30 text-primary"
            >
              <Globe className="h-3.5 w-3.5" /> {t("brand.internationalNgo")}
            </Badge>
            <Link to="/login">
              <Button size="sm" variant="default" className="gap-2 font-semibold">
                <LogIn className="h-4 w-4" /> {t("auth.portalLogin")}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="border-b border-border bg-gradient-to-b from-primary/5 via-background to-background py-8 text-center px-4">
        <div className="container max-w-4xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" /> {t("landing.subtitle")}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
            {t("landing.title")}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl mx-auto">
            {t("landing.description")}
          </p>
        </div>
      </section>

      <main className="flex-1 container max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <LandingProposalForm />
      </main>

      <footer className="border-t border-border bg-muted/30 py-6 text-center text-xs text-muted-foreground">
        <div className="container max-w-7xl mx-auto px-4 space-y-1">
          <p className="font-semibold text-foreground">{t("landing.footerOrg")}</p>
          <p>{t("brand.acronym")}</p>
        </div>
      </footer>
    </div>
  );
}
