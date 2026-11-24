import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getAppData } from "@/lib/store.functions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BarChart3 } from "lucide-react";
import { useTranslation } from "@/lib/i18n-provider";

export const Route = createFileRoute("/monitoring")({
  head: () => ({
    meta: [
      { title: "Monitoring & Evaluation — FARM STEW IMPACT360" },
      {
        name: "description",
        content:
          "Track 5 outcomes, 9 outputs, targets, baselines and certification metrics in FARM STEW IMPACT360.",
      },
      { property: "og:title", content: "Monitoring & Evaluation — FARM STEW IMPACT360" },
      {
        property: "og:description",
        content:
          "Track 5 outcomes, 9 outputs, targets, baselines and certification metrics in FARM STEW IMPACT360.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MonitoringPage,
});

function MonitoringPage() {
  const fetchData = useServerFn(getAppData);
  const { t } = useTranslation();

  const { data: appData, isLoading } = useQuery({
    queryKey: ["appData"],
    queryFn: () => fetchData(),
  });

  if (isLoading || !appData) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
          {t("me.title")}
        </h1>
        <p className="text-sm text-muted-foreground">{t("me.subtitle")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {appData.indicators.map((ind) => {
          const pct = Math.min(100, Math.round((ind.actual / (ind.target || 1)) * 100));
          return (
            <Card key={ind.id} className="card-elevated">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{ind.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>
                    {t("me.baselineLabel")} {ind.baseline}
                  </span>
                  <span>
                    {t("me.targetLabel")} {ind.target}
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="font-display text-2xl font-bold">{ind.actual}</span>
                  <span className="text-xs font-semibold text-primary">
                    {pct}% {t("me.achieved")}
                  </span>
                </div>
                <Progress value={pct} />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
