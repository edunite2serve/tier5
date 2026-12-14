import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getAppData } from "@/lib/store.functions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Settings, Mail, CheckCircle2, Info } from "lucide-react";
import { useTranslation } from "@/lib/i18n-provider";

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

      {/* Email Delivery (managed by Cloud authentication) */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            {t("settings.emailService") || "Email Delivery"}
          </CardTitle>
          <CardDescription>
            {t("settings.emailServiceDesc") ||
              "Verification links and password reset messages are delivered by the managed authentication service."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5 max-w-2xl">
          {/* Delivery status */}
          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-4 py-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              <span className="text-sm font-medium">
                {t("settings.emailStatus") || "Delivery status"}
              </span>
            </div>
            <Badge variant="default">{t("settings.emailActive") || "Active"}</Badge>
          </div>

          <p className="text-sm text-muted-foreground">
            {t("settings.emailCloudDesc") ||
              "Account verification, password resets and account notices are sent by the platform's managed authentication service. No external mail provider, API key or SMTP configuration is required."}
          </p>

          {/* How delivery works */}
          <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <Info className="h-4 w-4 text-primary" />
              {t("settings.emailHelpTitle") || "How delivery works"}
            </div>
            <ul className="text-xs text-muted-foreground space-y-1 pl-2">
              <li>
                {t("settings.emailHelp1") ||
                  "Applicants receive a verification link after creating an account."}
              </li>
              <li>
                {t("settings.emailHelp2") ||
                  "The link returns to the verification page and confirms the email address."}
              </li>
              <li>
                {t("settings.emailHelp3") ||
                  "Password reset messages are delivered through the same channel."}
              </li>
              <li>
                {t("settings.emailHelp4") ||
                  "Repeat sends to the same address are rate-limited for 60 seconds."}
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
