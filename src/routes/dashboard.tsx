import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import {
  Tractor,
  FileText,
  Globe2,
  MapPin,
  Home,
  CheckCircle2,
  Award,
  Users,
  DollarSign,
  TrendingUp,
  Clock,
  Calendar,
  ChevronRight,
  ClipboardList,
  MessageSquare,
} from "lucide-react";
import { getDashboardStats, getAppData } from "@/lib/store.functions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useTranslation } from "@/lib/i18n-provider";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — FARM STEW IMPACT360" },
      {
        name: "description",
        content:
          "Executive overview of FARM STEW active programmes, proposals, communities, budgets and impact metrics.",
      },
      { property: "og:title", content: "Dashboard — FARM STEW IMPACT360" },
      {
        property: "og:description",
        content:
          "Executive overview of FARM STEW active programmes, proposals, communities, budgets and impact metrics.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});

const STATUS_COLORS: Record<string, string> = {
  Approved: "oklch(0.55 0.12 155)",
  "Under Review": "oklch(0.5 0.09 245)",
  Submitted: "oklch(0.7 0.15 75)",
  "Revision Requested": "oklch(0.55 0.2 27)",
  Draft: "oklch(0.6 0.03 256)",
};

function fmtCurr(amount: number, curr = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: curr,
    maximumFractionDigits: 0,
  }).format(amount);
}

function DashboardPage() {
  const { t } = useTranslation();
  const fetchStats = useServerFn(getDashboardStats);
  const fetchData = useServerFn(getAppData);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["dashboardStats"],
    queryFn: () => fetchStats(),
  });

  const { data: appData } = useQuery({
    queryKey: ["appData"],
    queryFn: () => fetchData(),
  });

  if (statsLoading || !stats || !appData) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  // Chart 1: Proposals by Status
  const statusCounts = appData.proposals.reduce(
    (acc, p) => {
      acc[p.status] = (acc[p.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const proposalStatusData = Object.entries(statusCounts).map(([name, value]) => ({
    name,
    value,
    color: STATUS_COLORS[name] ?? "oklch(0.5 0.09 245)",
  }));

  // Chart 2: Budget vs Expenditure by Proposal
  const budgetData = appData.proposals.slice(0, 5).map((p) => ({
    name: p.reference,
    ApprovedBudget: p.totalCost,
    Expenditure: p.budget.reduce((sum, b) => sum + b.expenditure, 0),
  }));

  // Chart 3: Households vs Certification by Community
  const communityData = appData.communities.map((c) => {
    const hh = c.householdsCount ?? c.households ?? 50;
    return {
      name: c.name,
      Registered: hh,
      Certified: c.certified ? hh : Math.round(hh * 0.4),
    };
  });

  const certPct = (n: number, d: number) => Math.round((n / (d || 1)) * 100);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
              {t("dash.title")}
            </h1>
            <Badge className="bg-primary/10 text-primary border-primary/20 font-bold uppercase text-[11px]">
              IMPACT360
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{t("dash.subtitle")}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline">
            <Link to="/reports">{t("dash.generateReports")}</Link>
          </Button>
          <Button asChild>
            <Link to="/proposals/new">{t("dash.newProposal")}</Link>
          </Button>
        </div>
      </div>

      {/* Top Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: t("dash.activeProgrammes"),
            value: stats.activeProgrammes,
            sub: `${stats.totalProposals} ${t("dash.totalProposals")}`,
            icon: Tractor,
            badge: t("dash.operational"),
          },
          {
            title: t("dash.countriesDistricts"),
            value: `${stats.countries} / ${stats.districts}`,
            sub: t("dash.coverage"),
            icon: Globe2,
            badge: `${stats.countries} ${t("dash.locations")}`,
          },
          {
            title: t("dash.communitiesEngaged"),
            value: stats.communitiesEngaged,
            sub: t("dash.certifiedCommunities"),
            icon: MapPin,
            badge: `${certPct(stats.certifiedCommunities, stats.communitiesEngaged)}% ${t("dash.certified")}`,
          },
          {
            title: t("dash.registeredHouseholds"),
            value: stats.registeredHouseholds.toLocaleString(),
            sub: t("dash.certifiedHouseholds"),
            icon: Home,
            badge: `${certPct(stats.certifiedHouseholds, stats.registeredHouseholds)}% ${t("dash.certified")}`,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title} className="card-elevated">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {item.title}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-2">
                  <p className="font-display text-3xl font-bold text-foreground">{item.value}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{item.sub}</p>
                </div>
                <div className="mt-3">
                  <Badge variant="secondary" className="text-[11px]">
                    {item.badge}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Secondary Financial & Activity Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="card-elevated border-l-4 border-l-primary">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  {t("dash.approvedBudgets")}
                </p>
                <p className="font-display text-xl font-bold text-foreground">
                  {fmtCurr(stats.totalBudget)}
                </p>
              </div>
              <DollarSign className="h-6 w-6 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated border-l-4 border-l-success">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  {t("dash.actualExpenditure")}
                </p>
                <p className="font-display text-xl font-bold text-foreground">
                  {fmtCurr(stats.totalExpenditure)}
                </p>
              </div>
              <TrendingUp className="h-6 w-6 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated border-l-4 border-l-warning">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  {t("dash.pendingApprovals")}
                </p>
                <p className="font-display text-xl font-bold text-foreground">
                  {stats.pendingApprovals}
                </p>
              </div>
              <Clock className="h-6 w-6 text-warning" />
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated border-l-4 border-l-accent">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  {t("dash.activeTrainers")}
                </p>
                <p className="font-display text-xl font-bold text-foreground">
                  {stats.activeTrainers}
                </p>
              </div>
              <Users className="h-6 w-6 text-accent" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Chart 1: Proposal Status Distribution */}
        <Card className="card-elevated lg:col-span-1">
          <CardHeader>
            <CardTitle>{t("dash.proposalStatus")}</CardTitle>
            <CardDescription>{t("dash.proposalStatusDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={proposalStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {proposalStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Chart 2: Budget vs Expenditure */}
        <Card className="card-elevated lg:col-span-2">
          <CardHeader>
            <CardTitle>{t("dash.budgetVsExpenditure")}</CardTitle>
            <CardDescription>{t("dash.budgetVsExpenditureDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetData}>
                  <XAxis dataKey="name" stroke="currentColor" fontSize={12} />
                  <YAxis stroke="currentColor" fontSize={12} />
                  <Tooltip formatter={(value) => [`$${Number(value).toLocaleString()}`, ""]} />
                  <Bar
                    dataKey="ApprovedBudget"
                    fill="var(--color-primary)"
                    name="Approved Budget"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="Expenditure"
                    fill="var(--color-success)"
                    name="Expenditure"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Community Engagement Chart & Recent Proposals */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Chart 3: Community Registration vs Certification */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle>{t("dash.hhVsCert")}</CardTitle>
            <CardDescription>{t("dash.hhVsCertDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={communityData}>
                  <XAxis dataKey="name" stroke="currentColor" fontSize={12} />
                  <YAxis stroke="currentColor" fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="Registered" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Certified" fill="var(--color-chart-3)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Recent Proposals List */}
        <Card className="card-elevated">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>{t("dash.programmeProposals")}</CardTitle>
              <CardDescription>{t("dash.latestProposals")}</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/proposals" className="gap-1">
                {t("dash.viewAll")} <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {appData.proposals.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-lg border border-border p-3 transition-colors hover:bg-muted/50"
                >
                  <div className="min-w-0 flex-1 pr-3">
                    <p className="truncate text-sm font-semibold text-foreground">{p.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {p.reference} · {p.locations[0]?.country ?? t("proposals.global")} ·{" "}
                      {fmtCurr(p.totalCost)}
                    </p>
                  </div>
                  <Badge
                    style={{
                      backgroundColor: STATUS_COLORS[p.status] ?? "var(--color-muted)",
                      color: "#fff",
                    }}
                  >
                    {p.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Integrations row: Field Surveys, Currency, Reminders */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="card-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-base">{t("dash.fieldSurveys")}</CardTitle>
              <CardDescription>{t("dash.fieldSurveysDesc")}</CardDescription>
            </div>
            <ClipboardList className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-bold">{appData.surveys.length}</p>
            <p className="text-xs text-muted-foreground">
              {appData.surveySubmissions.length} {t("dash.submissions")} ·{" "}
              {appData.surveySubmissions.filter((s) => !s.synced).length} {t("dash.pendingSync")}
            </p>
            <Button asChild variant="outline" size="sm" className="mt-3 w-full">
              <Link to="/surveys">{t("dash.manageSurveys")}</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-base">{t("dash.currency")}</CardTitle>
              <CardDescription>{t("dash.currencyDesc")}</CardDescription>
            </div>
            <DollarSign className="h-5 w-5 text-success" />
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-bold">{appData.currencyRates.length}</p>
            <p className="text-xs text-muted-foreground">{t("dash.currenciesTracked")}</p>
            <Button asChild variant="outline" size="sm" className="mt-3 w-full">
              <Link to="/proposals">{t("dash.viewBudgets")}</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-base">{t("dash.reminders")}</CardTitle>
              <CardDescription>{t("dash.remindersDesc")}</CardDescription>
            </div>
            <MessageSquare className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-bold">{appData.reminders.length}</p>
            <p className="text-xs text-muted-foreground">
              {appData.reminders.filter((r) => r.status === "Scheduled").length}{" "}
              {t("dash.scheduled")} ·{" "}
              {appData.reminders.filter((r) => r.status === "Failed").length} {t("dash.failed")}
            </p>
            <Button asChild variant="outline" size="sm" className="mt-3 w-full">
              <Link to="/reminders">{t("dash.manageReminders")}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
