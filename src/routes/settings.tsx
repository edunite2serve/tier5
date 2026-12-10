import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { getAppData } from "@/lib/store.functions";
import { getEmailConfig, sendTestEmail } from "@/lib/email.functions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Settings, Mail, Send, CheckCircle2, AlertCircle, Info } from "lucide-react";
import { useTranslation } from "@/lib/i18n-provider";
import { toast } from "sonner";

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
  const fetchEmailConfig = useServerFn(getEmailConfig);
  const sendTest = useServerFn(sendTestEmail);

  const [testRecipient, setTestRecipient] = useState("");

  const { data: appData, isLoading } = useQuery({
    queryKey: ["appData"],
    queryFn: () => fetchData(),
  });

  const { data: emailConfig } = useQuery({
    queryKey: ["emailConfig"],
    queryFn: () => fetchEmailConfig(),
  });

  const testMutation = useMutation({
    mutationFn: (to: string) => sendTest({ data: { to } }),
    onSuccess: () => {
      toast.success(
        t("settings.emailTestSuccess") || "Test email sent successfully! Check your inbox.",
      );
    },
    onError: (err: unknown) => {
      toast.error(
        (t("settings.emailTestFail") || "Failed to send test email.") +
          " " +
          (err instanceof Error ? err.message : ""),
      );
    },
  });

  const handleSendTest = () => {
    if (!testRecipient.trim()) {
      toast.error(t("settings.emailTestRecipient") || "Please enter a test email recipient.");
      return;
    }
    testMutation.mutate(testRecipient.trim());
  };

  if (isLoading || !appData) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const emailActive = emailConfig?.configured ?? false;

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

      {/* Email Service Configuration */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            {t("settings.emailService")}
          </CardTitle>
          <CardDescription>{t("settings.emailServiceDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5 max-w-2xl">
          {/* Service status */}
          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-4 py-3">
            <div className="flex items-center gap-2">
              {emailActive ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              ) : (
                <AlertCircle className="h-5 w-5 text-amber-500" />
              )}
              <span className="text-sm font-medium">{t("settings.emailStatus")}</span>
            </div>
            <Badge variant={emailActive ? "default" : "secondary"}>
              {emailActive ? t("settings.emailConfigured") : t("settings.emailNotConfigured")}
            </Badge>
          </div>

          <p className="text-sm text-muted-foreground">
            {emailActive ? t("settings.emailActive") : t("settings.emailInactive")}
          </p>

          {/* API Key info */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">{t("settings.emailApiKey")}</Label>
            <div className="flex items-center gap-2">
              <Input
                type="password"
                value={emailActive ? "••••••••••••••••" : ""}
                readOnly
                placeholder="No API key configured"
                className="flex-1"
              />
              <Badge variant={emailActive ? "default" : "outline"}>
                {emailActive ? t("settings.emailConfigured") : t("settings.emailNotConfigured")}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {t("settings.emailApiKeyDesc")}
            </p>
          </div>

          {/* Sender identity (read-only display from server config) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">{t("settings.emailFromName")}</Label>
              <Input value={emailConfig?.fromName ?? "FARM STEW Tier 5"} readOnly />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">{t("settings.emailFromEmail")}</Label>
              <Input value={emailConfig?.fromEmail ?? "noreply@fsvlc.org"} readOnly />
            </div>
          </div>

          {/* Test email */}
          <div className="space-y-2 border-t border-border pt-4">
            <Label htmlFor="testEmail" className="text-sm font-semibold">
              {t("settings.emailTestRecipient")}
            </Label>
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                id="testEmail"
                type="email"
                value={testRecipient}
                onChange={(e) => setTestRecipient(e.target.value)}
                placeholder={t("settings.emailTestRecipientPlaceholder") || "name@example.com"}
                className="flex-1"
              />
              <Button
                onClick={handleSendTest}
                disabled={testMutation.isPending || !emailActive}
                className="gap-2"
              >
                <Send className="h-4 w-4" />
                {testMutation.isPending
                  ? t("settings.emailTestSending")
                  : t("settings.sendTestEmail")}
              </Button>
            </div>
            {!emailActive && (
              <p className="text-xs text-amber-600 dark:text-amber-400">
                {t("settings.emailInactive")}
              </p>
            )}
          </div>

          {/* How to configure */}
          <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <Info className="h-4 w-4 text-primary" />
              {t("settings.emailHelpTitle")}
            </div>
            <ul className="text-xs text-muted-foreground space-y-1 pl-2">
              <li>{t("settings.emailHelp1")}</li>
              <li>{t("settings.emailHelp2")}</li>
              <li>{t("settings.emailHelp3")}</li>
              <li>{t("settings.emailHelp4")}</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
