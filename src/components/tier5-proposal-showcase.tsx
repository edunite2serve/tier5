import React from "react";
import {
  Sprout,
  HeartHandshake,
  TrendingUp,
  Sun,
  ShieldCheck,
  Calendar,
  Users,
  Target,
  Award,
  CheckCircle2,
  Apple,
  Droplets,
  Coins,
  Sparkles,
  MapPin,
  ClipboardList,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/lib/i18n-provider";

interface Tier5ProposalShowcaseProps {
  onApplyClick: () => void;
}

export function Tier5ProposalShowcase({ onApplyClick }: Tier5ProposalShowcaseProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-10 sm:space-y-16">
      {/* Hero Visual Section */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-background to-emerald-500/5 p-5 sm:p-8 md:p-12 shadow-xl">
        <div className="absolute top-0 right-0 -mr-12 -mt-12 sm:-mr-16 sm:-mt-16 w-56 h-56 sm:w-80 sm:h-80 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="max-w-3xl space-y-4 sm:space-y-6 relative z-10">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="border-primary/40 text-primary font-bold px-2.5 py-1 text-[10px] sm:text-xs"
            >
              TIER 5 — Boots on the Ground
            </Badge>
            <Badge className="bg-emerald-600 text-white font-semibold text-[10px] sm:text-xs">
              3-Year Cycle Framework
            </Badge>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-foreground leading-[1.15]">
            FARM STEW Three-Year Program Proposal
          </h1>

          <p className="text-sm sm:text-lg text-muted-foreground leading-relaxed">
            Equipping rural and vulnerable households with the recipe for abundant life: hands-on
            training in organic farming, plant-based nutrition, sanitation, enterprise, and water
            purification to achieve sustainable community certification.
          </p>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1 sm:pt-2">
            <Button
              size="lg"
              onClick={onApplyClick}
              className="gap-2 font-bold shadow-md shadow-primary/20 text-sm sm:text-base h-10 sm:h-11"
            >
              Apply Now <ArrowRight className="h-4 w-4" />
            </Button>
            <a
              href="#framework"
              className="text-xs sm:text-sm font-semibold text-primary hover:underline"
            >
              Explore 3-Year Model & Outcomes ↓
            </a>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-4 sm:pt-6 border-t border-border/60">
            <div className="space-y-1">
              <span className="text-xl sm:text-2xl font-black text-primary">50</span>
              <p className="text-[10px] sm:text-xs text-muted-foreground font-medium">
                Households / Community
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-xl sm:text-2xl font-black text-primary">48</span>
              <p className="text-[10px] sm:text-xs text-muted-foreground font-medium">
                Weeks of Coaching / Year
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-xl sm:text-2xl font-black text-primary">&ge; 80%</span>
              <p className="text-[10px] sm:text-xs text-muted-foreground font-medium">
                Certification Target
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-xl sm:text-2xl font-black text-primary">10</span>
              <p className="text-[10px] sm:text-xs text-muted-foreground font-medium">
                Communities / 3 Years
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Core Program Outcomes from Image 2 */}
      <section id="framework" className="space-y-4 sm:space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2 px-2">
          <Badge
            variant="outline"
            className="border-primary/30 text-primary text-[10px] sm:text-xs"
          >
            Section 10: Program Outcomes
          </Badge>
          <h2 className="font-display text-xl sm:text-3xl font-extrabold text-foreground">
            5 Core Pillars of Sustainable Transformation
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Measured through rigorous baseline and endline assessments across every enrolled
            household.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card className="border-primary/20 hover:border-primary/40 transition-all hover:shadow-md">
            <CardContent className="p-6 space-y-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Apple className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-foreground">1. Fight Hunger</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                <strong className="text-foreground">Problem:</strong> 1 in 5 children under 5
                suffers from severe malnutrition.
              </p>
              <p className="text-xs text-foreground/90 leading-relaxed">
                <strong className="text-primary">Outcome:</strong> By Year 3, 100% of target
                population is well nourished with diversified plant-based kitchen gardens and seed
                security.
              </p>
            </CardContent>
          </Card>

          <Card className="border-primary/20 hover:border-primary/40 transition-all hover:shadow-md">
            <CardContent className="p-6 space-y-3">
              <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Droplets className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-foreground">2. Save Lives</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                <strong className="text-foreground">Problem:</strong> Preventable waterborne and
                hygiene-related diseases threaten child survival.
              </p>
              <p className="text-xs text-foreground/90 leading-relaxed">
                <strong className="text-primary">Outcome:</strong> 100% of target population
                survives, especially children to age 5, through tippy-taps, water purification, and
                sanitation.
              </p>
            </CardContent>
          </Card>

          <Card className="border-primary/20 hover:border-primary/40 transition-all hover:shadow-md">
            <CardContent className="p-6 space-y-3">
              <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Coins className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-foreground">
                3. Alleviate Poverty
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                <strong className="text-foreground">Problem:</strong> Two-thirds of extreme poor are
                subsistence farmers with limited savings instruments.
              </p>
              <p className="text-xs text-foreground/90 leading-relaxed">
                <strong className="text-primary">Outcome:</strong> 100% of enrolled families
                participate in Village Savings and Loan Associations (VSLA) and profitable
                micro-enterprises.
              </p>
            </CardContent>
          </Card>

          <Card className="border-primary/20 hover:border-primary/40 transition-all hover:shadow-md">
            <CardContent className="p-6 space-y-3">
              <div className="h-10 w-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-foreground">4. Restore Hope</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                <strong className="text-foreground">Problem:</strong> Depression, domestic abuse,
                substance addictions, and menstrual health stigmas.
              </p>
              <p className="text-xs text-foreground/90 leading-relaxed">
                <strong className="text-primary">Outcome:</strong> Violence-free homes, weekly
                fellowship, reusable menstrual hygiene kits for schoolgirls, and reduced addictions.
              </p>
            </CardContent>
          </Card>

          <Card className="border-primary/20 hover:border-primary/40 transition-all hover:shadow-md sm:col-span-2 lg:col-span-2">
            <CardContent className="p-6 space-y-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <TrendingUp className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-foreground">
                5. Promote Self-Reliance
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                <strong className="text-foreground">Problem:</strong> Traditional external aid
                frequently breeds dependency and breaks local initiative.
              </p>
              <p className="text-xs text-foreground/90 leading-relaxed">
                <strong className="text-primary">Outcome:</strong> Measured sustainable progress
                remains active and documented 2 full years after official FARM STEW Home
                Certification.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 3-Year Implementation Lifecycle & Trainer Schedule (Image 1 & 2) */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 md:p-8 space-y-6 sm:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-b border-border pb-4 sm:pb-6">
          <div className="min-w-0">
            <Badge
              variant="outline"
              className="border-primary/30 text-primary mb-1 text-[10px] sm:text-xs"
            >
              Section 8: Program Cycle
            </Badge>
            <h2 className="font-display text-lg sm:text-2xl font-extrabold text-foreground">
              3-Year Cycle Trainer Deployment Schedule
            </h2>
            <p className="text-[11px] sm:text-xs text-muted-foreground mt-1">
              Structured progressive coaching model enabling 1 trainer to impact 10 communities (500
              households) over 3 years.
            </p>
          </div>
          <Button onClick={onApplyClick} size="sm" className="font-bold shrink-0 w-full sm:w-auto">
            Submit Proposal for Your Country
          </Button>
        </div>

        <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-border bg-muted/20 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-display text-lg font-black text-primary">Year 1 (Y1)</span>
              <Badge className="bg-primary/10 text-primary hover:bg-primary/20">
                4 Communities
              </Badge>
            </div>
            <ul className="text-xs space-y-2.5 text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  Trainer coaches <strong>4 communities</strong> weekly (Mon, Tue, Wed, Thu) for 48
                  weeks.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>50 households registered per community with commitment forms signed.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>Baseline survey administered to &ge; 40 households per community.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  Year-end evaluation to certify households meeting full FARM STEW criteria.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-border bg-muted/20 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-display text-lg font-black text-primary">Year 2 (Y2)</span>
              <Badge className="bg-primary/10 text-primary hover:bg-primary/20">
                7 Communities Total
              </Badge>
            </div>
            <ul className="text-xs space-y-2.5 text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  Continues coaching <strong>4 Y1 communities 1 day/month</strong> (volunteers
                  handle weekly check-ins).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  Launches <strong>3 new communities</strong> (E, F, G) trained weekly (48 visits/yr
                  each).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>Total active communities under supervision expands to 7.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-border bg-muted/20 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-display text-lg font-black text-primary">Year 3 (Y3)</span>
              <Badge className="bg-primary/10 text-primary hover:bg-primary/20">
                10 Communities Total
              </Badge>
            </div>
            <ul className="text-xs space-y-2.5 text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>Y1 communities visited once every 3 months for sustainability checks.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>Y2 communities visited 1 day/month.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  Launches <strong>final 3 communities</strong> (H, I, J) with 48 weekly trainings.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  Endline impact assessment & official <strong>80% community certification</strong>{" "}
                  awards.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 9 Project Outputs from Image 2 & 3 */}
      <section className="space-y-4 sm:space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2 px-2">
          <Badge
            variant="outline"
            className="border-primary/30 text-primary text-[10px] sm:text-xs"
          >
            Section 11: Project Outputs
          </Badge>
          <h2 className="font-display text-xl sm:text-3xl font-extrabold text-foreground">
            9 Core Outputs for Certified Homes & Communities
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Clear, verifiable milestones collected through training records and certification
            audits.
          </p>
        </div>

        <div className="grid gap-3 sm:gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              id: 1,
              title: "Productive Kitchen Gardens & Farms",
              desc: "Compost piles, mulching, seed saving, organic crop nurseries, and double-dug beds.",
              category: "Fight Hunger",
            },
            {
              id: 2,
              title: "Child Nutrition & Healthy Weight",
              desc: "Normal MUAC, absence of bilateral edema, enriched porridge, and breastfeeding up to age two.",
              category: "Fight Hunger",
            },
            {
              id: 3,
              title: "Improved Household Sanitation",
              desc: "Functional tippy-taps with soap, rubbish pits, energy-saving stoves, dish racks, and clean latrines.",
              category: "Prevent Disease",
            },
            {
              id: 4,
              title: "Safe Water Purification",
              desc: "Boiling, solar disinfection (SODIS), charcoal filtration, and covered water storage.",
              category: "Prevent Disease",
            },
            {
              id: 5,
              title: "Village Savings & Loans (VSLA)",
              desc: "Formalized community savings groups, shared investment funds, and transparent book-keeping.",
              category: "Alleviate Poverty",
            },
            {
              id: 6,
              title: "Household Enterprises (IGA)",
              desc: "Soybean processing, agricultural value-addition, small animal husbandry, and family businesses.",
              category: "Alleviate Poverty",
            },
            {
              id: 7,
              title: "Menstrual Hygiene Management",
              desc: "Reusable washable pad kits for mothers and schoolgirls (11–15 years) ensuring uninterrupted education.",
              category: "Restore Hope",
            },
            {
              id: 8,
              title: "Family Wellbeing & Peace",
              desc: "Weekly faith fellowship, temperance, substance-free homes, and positive conflict resolution.",
              category: "Restore Hope",
            },
            {
              id: 9,
              title: "Sustained Self-Reliance",
              desc: "Quarterly ongoing monitoring showing persistent certification compliance 2 years post-graduation.",
              category: "Promote Self-reliance",
            },
          ].map((out) => (
            <div
              key={out.id}
              className="p-4 rounded-xl border border-border bg-card space-y-2 hover:border-primary/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-primary">Output {out.id}</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-muted text-muted-foreground">
                  {out.category}
                </span>
              </div>
              <h4 className="font-display text-sm font-bold text-foreground">{out.title}</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">{out.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Methodology & Certified Community Incentives from Image 3 & 4 */}
      <section className="grid gap-4 sm:gap-6 md:grid-cols-2">
        <Card className="border-border">
          <CardContent className="p-4 sm:p-6 space-y-3 sm:space-y-4">
            <Badge
              variant="outline"
              className="border-primary/30 text-primary text-[10px] sm:text-xs"
            >
              Section 13: Methodology
            </Badge>
            <h3 className="font-display text-lg sm:text-xl font-bold text-foreground">
              Behavior Change & Community Engagement
            </h3>
            <ul className="text-xs space-y-3 text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <BookOpen className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <strong className="text-foreground">Training of Trainers (TOT):</strong> Intensive
                  certification on the Recipe for Abundant Life manual, pedagogical skills, and
                  field management.
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Users className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <strong className="text-foreground">Volunteer Participation:</strong> Two local
                  volunteers per community mobilized to sustain weekly coaching between trainer
                  visits.
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <HeartHandshake className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <strong className="text-foreground">Total Community Engagement:</strong> Serving
                  all people regardless of creed, race, gender, or marital status under signed
                  partner MoUs.
                </div>
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="p-4 sm:p-6 space-y-3 sm:space-y-4">
            <Badge
              variant="outline"
              className="border-primary/30 text-primary text-[10px] sm:text-xs"
            >
              Section 13.7: Certified Community Incentives
            </Badge>
            <h3 className="font-display text-lg sm:text-xl font-bold text-foreground">
              80% Certification Threshold & Rewards
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              When <strong className="text-foreground">&ge; 80%</strong> of registered households in
              a cluster of 50 homes become Certified FARM STEW Homes, the community earns official
              recognition and qualifies for capital development incentives:
            </p>
            <div className="grid grid-cols-2 gap-2 sm:gap-2.5 pt-1">
              <div className="p-2 sm:p-2.5 rounded-lg bg-muted/40 border border-border text-xs font-medium flex items-center gap-2">
                <Droplets className="h-4 w-4 text-blue-500 shrink-0" />
                <span>Protected Boreholes</span>
              </div>
              <div className="p-2 sm:p-2.5 rounded-lg bg-muted/40 border border-border text-xs font-medium flex items-center gap-2">
                <Sprout className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>Seedlings & Nurseries</span>
              </div>
              <div className="p-2 sm:p-2.5 rounded-lg bg-muted/40 border border-border text-xs font-medium flex items-center gap-2">
                <Sun className="h-4 w-4 text-amber-500 shrink-0" />
                <span>Threshing Floors</span>
              </div>
              <div className="p-2 sm:p-2.5 rounded-lg bg-muted/40 border border-border text-xs font-medium flex items-center gap-2">
                <Coins className="h-4 w-4 text-primary shrink-0" />
                <span>Small Enterprises</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Call to action at bottom */}
      <section className="rounded-2xl bg-primary text-primary-foreground p-6 sm:p-8 text-center space-y-3 sm:space-y-4 shadow-lg">
        <h3 className="font-display text-xl sm:text-2xl font-black">
          Ready to Submit a Boots on the Ground Program Proposal?
        </h3>
        <p className="text-xs sm:text-sm text-primary-foreground/90 max-w-xl mx-auto">
          Complete the interactive multi-step proposal form with GPS pinging for each community,
          annual household target projections, and instant certified PDF/Word export.
        </p>
        <Button
          size="lg"
          variant="secondary"
          onClick={onApplyClick}
          className="font-bold text-primary gap-2 h-11"
        >
          Open Application Form <ArrowRight className="h-4 w-4" />
        </Button>
      </section>
    </div>
  );
}
