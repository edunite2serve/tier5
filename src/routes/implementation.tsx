import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getAppData } from "@/lib/store.functions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tractor, MapPin, Users, CheckCircle2 } from "lucide-react";
import { useTranslation } from "@/lib/i18n-provider";

export const Route = createFileRoute("/implementation")({
  head: () => ({
    meta: [
      { title: "Programme Implementation — FARM STEW IMPACT360" },
      {
        name: "description",
        content:
          "Operational tracking of field training, community engagement and household visits in FARM STEW IMPACT360.",
      },
      { property: "og:title", content: "Programme Implementation — FARM STEW IMPACT360" },
      {
        property: "og:description",
        content:
          "Operational tracking of field training, community engagement and household visits in FARM STEW IMPACT360.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ImplementationPage,
});

function ImplementationPage() {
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
          {t("impl.title")}
        </h1>
        <p className="text-sm text-muted-foreground">{t("impl.subtitle")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">{t("impl.engagedCommunities")}</p>
            <p className="font-display text-2xl font-bold">{appData.communities.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">{t("impl.registeredHouseholds")}</p>
            <p className="font-display text-2xl font-bold">{appData.households.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">{t("impl.activeTrainers")}</p>
            <p className="font-display text-2xl font-bold">{appData.trainers.length}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="card-elevated">
        <CardHeader>
          <CardTitle>{t("impl.activeActivitiesTitle")}</CardTitle>
          <CardDescription>{t("impl.activeActivitiesDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {appData.proposals
              .flatMap((p) => p.activities)
              .map((a) => (
                <div key={a.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-bold text-sm">{a.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {t("impl.responsible")}: {a.responsible} · {t("impl.start")}: {a.startDate} ·{" "}
                      {t("impl.end")}: {a.endDate}
                    </p>
                  </div>
                  <Badge variant={a.status === "Completed" ? "default" : "outline"}>
                    {a.status}
                  </Badge>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
