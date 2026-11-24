import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getAppData } from "@/lib/store.functions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Award } from "lucide-react";
import { useTranslation } from "@/lib/i18n-provider";

export const Route = createFileRoute("/communities")({
  head: () => ({
    meta: [
      { title: "Communities — FARM STEW IMPACT360" },
      {
        name: "description",
        content:
          "Target communities, GPS mapping, household registrations and 80% certification status.",
      },
      { property: "og:title", content: "Communities — FARM STEW IMPACT360" },
      {
        property: "og:description",
        content:
          "Target communities, GPS mapping, household registrations and 80% certification status.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CommunitiesPage,
});

function CommunitiesPage() {
  const { t } = useTranslation();
  const fetchData = useServerFn(getAppData);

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
          {t("comm.title")}
        </h1>
        <p className="text-sm text-muted-foreground">{t("comm.subtitle")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {appData.communities.map((c) => (
          <Card key={c.id} className="card-elevated">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <Badge variant={c.certified ? "default" : "outline"}>
                  {c.certified ? t("comm.certified") : t("comm.inProgress")}
                </Badge>
                <MapPin className="h-4 w-4 text-muted-foreground" />
              </div>
              <CardTitle className="text-lg mt-2">{c.name}</CardTitle>
              <CardDescription>
                {c.district}, {c.country}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-1 text-xs text-muted-foreground">
                <p>
                  {t("comm.households")}:{" "}
                  <strong className="text-foreground">{c.households}</strong>
                </p>
                <p>
                  {t("comm.trainer")}: <strong className="text-foreground">{c.trainer}</strong>
                </p>
                <p>
                  {t("comm.implYear")}:{" "}
                  <strong className="text-foreground">
                    {t("comm.year")} {c.year}
                  </strong>
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
