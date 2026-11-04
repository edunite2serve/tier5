import { createFileRoute, Link } from "@tanstack/react-router";
import { FARM_STEW_LOGO_URL } from "@/lib/export-document";
import { LandingProposalForm } from "@/components/landing-proposal-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, Globe, LogIn } from "lucide-react";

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
                  FARM STEW
                </span>
                <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary uppercase tracking-wide">
                  IMPACT360
                </span>
              </div>
              <span className="text-xs text-muted-foreground font-medium hidden sm:inline">
                Integrated Program Management & Community Impact System
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge
              variant="outline"
              className="hidden md:flex gap-1.5 py-1 px-3 border-primary/30 text-primary"
            >
              <Globe className="h-3.5 w-3.5" /> International NGO Platform
            </Badge>
            <Link to="/login">
              <Button size="sm" variant="default" className="gap-2 font-semibold">
                <LogIn className="h-4 w-4" /> System Portal Login
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="bg-gradient-to-b from-primary/10 via-background to-background py-10 md:py-14 border-b border-border text-center px-4">
        <div className="container max-w-5xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs sm:text-sm font-semibold text-primary">
            <Sparkles className="h-4 w-4" /> Official FARM STEW IMPACT360 Proposal Portal
          </div>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground leading-tight">
            FARM STEW IMPACT360
            <span className="block text-xl sm:text-2xl md:text-3xl text-primary font-bold mt-1">
              Three-Year Program Proposal & Community Management
            </span>
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-3xl mx-auto">
            Interactive multi-step application for Tier 5 Boots on the Ground programs. Plan
            locations with interactive GPS mapping, auto-calculate 3-year household and community
            targets, auto-save drafts, and export certified PDF & Word documents with official FARM
            STEW branding.
          </p>
        </div>
      </section>

      <main className="flex-1 container max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <LandingProposalForm />
      </main>

      <footer className="border-t border-border bg-muted/30 py-6 text-center text-xs text-muted-foreground">
        <div className="container max-w-7xl mx-auto px-4 space-y-1">
          <p className="font-semibold text-foreground">
            FARM STEW International &bull; Program Management & Proposal System
          </p>
          <p>Farming, Attitude, Rest, Meals, Sanitation, Temperance, Enterprise, Water</p>
        </div>
      </footer>
    </div>
  );
}
