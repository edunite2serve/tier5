import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getAppData } from "@/lib/store.functions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Settings } from "lucide-react";
import { useTranslation } from "@/lib/i18n-provider";
import { EmailSettingsCard } from "@/components/email-settings-card";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "System Settings — FARM STEW Tier 5" },
      {
        name: "description",
        content:
          "Configure organisation info, currencies, email service and system preferences in FARM STEW Tier 5.",
      },
      { property: "og:title", content: "System Settings — FARM STEW Tier 5" },
      {
        property: "og:description",
        content:
          "Configure organisation info, currencies, email service and system preferences in FARM STEW Tier 5.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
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
          {t("settings.title")}
        </h1>
        <p className="text-sm text-muted-foreground">{t("settings.subtitle2")}</p>
      </div>

      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            {t("settings.orgProfileTitle")}
          </CardTitle>
          <CardDescription>{t("settings.orgProfileDesc2")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 max-w-xl">
          <div>
            <label className="text-sm font-medium">{t("settings.orgNameLabel")}</label>
            <Input defaultValue={appData.settings.organisation} />
          </div>
          <div>
            <label className="text-sm font-medium">{t("settings.taglineLabel")}</label>
            <Input defaultValue={appData.settings.tagline} />
          </div>
          <div>
            <label className="text-sm font-medium">{t("settings.currenciesLabel")}</label>
            <p className="text-xs text-muted-foreground">
              {appData.settings.currencies.join(", ")}
            </p>
          </div>
          <Button>{t("settings.save2Btn")}</Button>
        </CardContent>
      </Card>

      {/* Email delivery, test sends and notification preferences */}
      <EmailSettingsCard />
    </div>
  );
}
