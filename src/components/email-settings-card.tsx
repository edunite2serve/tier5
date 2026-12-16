import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Mail,
  Send,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Info,
  ShieldCheck,
  BellRing,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { getEmailConfig } from "@/lib/email.functions";
import { sendTestEmail } from "@/lib/email.functions";
import { sendVerificationLink } from "@/lib/verification.functions";
import { saveSettings, getAppData } from "@/lib/store.functions";
import type { NotificationSettings } from "@/lib/types";
import { useTranslation } from "@/lib/i18n-provider";

const DEFAULT_PREFS: NotificationSettings = {
  emailEnabled: true,
  proposalSubmitted: true,
  proposalDecision: true,
  activityDue: true,
  reportSubmitted: true,
  certificationCompleted: true,
};

const PREF_ROWS: { key: keyof NotificationSettings; label: string; hint: string }[] = [
  {
    key: "proposalSubmitted",
    label: "Proposal submitted for review",
    hint: "Alert reviewers when a partner organisation submits an annual proposal.",
  },
  {
    key: "proposalDecision",
    label: "Proposal approved, rejected or revision requested",
    hint: "Notify the applicant and coordinators when a decision is recorded.",
  },
  {
    key: "activityDue",
    label: "Activity or coaching visit approaching",
    hint: "Remind trainers and coordinators before a scheduled field activity.",
  },
  {
    key: "reportSubmitted",
    label: "Report submitted",
    hint: "Notify M&E and finance officers when a report is filed.",
  },
  {
    key: "certificationCompleted",
    label: "Certification assessment completed",
    hint: "Alert the programme team when a household or community is certified.",
  },
];

export function EmailSettingsCard() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const emailConfigFn = useServerFn(getEmailConfig);
  const sendTestFn = useServerFn(sendTestEmail);
  const resendFn = useServerFn(sendVerificationLink);
  const saveSettingsFn = useServerFn(saveSettings);
  const fetchData = useServerFn(getAppData);

  const {
    data: status,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["email-config"],
    queryFn: () => emailConfigFn(),
    staleTime: 60_000,
  });

  const { data: appData } = useQuery({
    queryKey: ["appData"],
    queryFn: () => fetchData(),
  });

  const prefs: NotificationSettings = appData?.settings?.notifications ?? DEFAULT_PREFS;

  const { user } = useAuth();
  const [sendingTest, setSendingTest] = useState(false);
  const [resendTo, setResendTo] = useState("");
  const [resending, setResending] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [draft, setDraft] = useState<NotificationSettings | null>(null);

  const activePrefs = draft ?? prefs;

  const handleTest = async () => {
    const to = user?.email ?? "";
    if (!to.includes("@")) {
      toast.error("Enter a valid email address to receive the test message.");
      return;
    }
    setSendingTest(true);
    try {
      await sendTestFn();
      toast.success(`Test email accepted for delivery to ${to}. Check the inbox and spam folder.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "The test email could not be sent.", {
        duration: 10000,
      });
    } finally {
      setSendingTest(false);
    }
  };

  const handleResend = async () => {
    const to = resendTo.trim().toLowerCase();
    if (!to.includes("@")) {
      toast.error("Enter the applicant's registered email address.");
      return;
    }
    setResending(true);
    try {
      const result = await resendFn({ data: { email: to } });
      if (!result.ok) {
        toast.error(result.error || "The verification link could not be sent.", {
          duration: 10000,
        });
        return;
      }
      if (result.alreadyVerified) {
        toast.success("That address is already verified — no link was needed.");
        return;
      }
      toast.success(`A fresh verification link was sent to ${to}.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "The verification link could not be sent.", {
        duration: 10000,
      });
    } finally {
      setResending(false);
    }
  };

  const handleSavePrefs = async () => {
    if (!appData) return;
    setSavingPrefs(true);
    try {
      await saveSettingsFn({
        data: {
          organisation: appData.settings.organisation,
          tagline: appData.settings.tagline,
          currencies: appData.settings.currencies,
          countries: appData.settings.countries,
          notifications: activePrefs,
        },
      });
      await queryClient.invalidateQueries({ queryKey: ["appData"] });
      setDraft(null);
      toast.success("Notification preferences saved.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Preferences could not be saved.");
    } finally {
      setSavingPrefs(false);
    }
  };

  const providerLabel = status?.provider
    ? status.provider.charAt(0).toUpperCase() + status.provider.slice(1)
    : "Managed authentication service";

  return (
    <Card className="card-elevated">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5 text-primary" />
          {t("settings.emailService") || "Email & Notifications"}
        </CardTitle>
        <CardDescription>
          {t("settings.emailServiceDesc") ||
            "Verification links, password resets and programme alerts are delivered to real inboxes."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 max-w-3xl">
        {/* Live delivery status */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-muted/30 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t("settings.emailChannel") || "Delivery channel"}
            </p>
            <div className="mt-1 flex items-center gap-2">
              {status?.configured ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              ) : (
                <ShieldCheck className="h-4 w-4 text-primary" />
              )}
              <span className="text-sm font-semibold text-foreground">{providerLabel}</span>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t("settings.emailFrom") || "Sender address"}
            </p>
            <p className="mt-1 text-sm font-semibold text-foreground break-all">
              {status?.from ?? "—"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={status?.configured ? "default" : "secondary"}>
            {status?.configured
              ? t("settings.emailProviderActive") || "Provider configured"
              : t("settings.emailCloudActive") || "Managed delivery active"}
          </Badge>
          {status?.keyPresent && !status?.configured && (
            <Badge variant="outline" className="border-amber-500/50 text-amber-700">
              {t("settings.emailKeyRejected") || "Check provider configuration"}
            </Badge>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 text-xs"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
            {t("settings.emailRecheck") || "Re-check"}
          </Button>
        </div>

        {status && !status.configured && status.reason && (
          <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
            <div className="flex items-center gap-1.5 font-bold">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{t("settings.emailNotice") || "Delivery notice"}</span>
            </div>
            <p className="mt-1 leading-relaxed">{status.reason}</p>
          </div>
        )}

        {/* Test delivery */}
        <div className="rounded-lg border border-border p-4 space-y-3">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <Send className="h-4 w-4 text-primary" />
            {t("settings.emailTestTitle") || "Send a test email"}
          </div>
          <p className="text-xs text-muted-foreground">
            {t("settings.emailTestDesc") ||
              "Confirm that messages reach a real inbox before inviting applicants."}
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              type="email"
              value={user?.email ?? ""}
              readOnly
              placeholder="name@organisation.org"
              aria-label="Test email recipient"
            />
            <Button
              onClick={() => void handleTest()}
              disabled={sendingTest || !status?.configured || !user?.email}
              className="gap-2"
            >
              {sendingTest ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {sendingTest
                ? t("settings.emailSending") || "Sending…"
                : t("settings.emailSendTest") || "Send test"}
            </Button>
          </div>
        </div>

        {/* Resend a verification link */}
        <div className="rounded-lg border border-border p-4 space-y-3">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <Mail className="h-4 w-4 text-primary" />
            {t("settings.emailResendTitle") || "Resend an activation link"}
          </div>
          <p className="text-xs text-muted-foreground">
            {t("settings.emailResendDesc") ||
              "Send a fresh verification link to an applicant who has not confirmed their address."}
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              type="email"
              value={resendTo}
              onChange={(e) => setResendTo(e.target.value)}
              placeholder="applicant@organisation.org"
              aria-label="Applicant email address"
            />
            <Button
              variant="outline"
              onClick={() => void handleResend()}
              disabled={resending}
              className="gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${resending ? "animate-spin" : ""}`} />
              {resending
                ? t("settings.emailSending") || "Sending…"
                : t("settings.emailResend") || "Resend link"}
            </Button>
          </div>
        </div>

        {/* Notification preferences */}
        <div className="rounded-lg border border-border p-4 space-y-4">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <BellRing className="h-4 w-4 text-primary" />
            {t("settings.notifyTitle") || "Notification preferences"}
          </div>

          <div className="flex items-start justify-between gap-4">
            <div>
              <Label htmlFor="pref-email-enabled" className="text-sm font-semibold">
                {t("settings.notifyEmailEnabled") || "Send notifications by email"}
              </Label>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t("settings.notifyEmailEnabledHint") ||
                  "In-app notifications always appear in the portal. Turn this off to stop email copies."}
              </p>
            </div>
            <Switch
              id="pref-email-enabled"
              checked={activePrefs.emailEnabled}
              onCheckedChange={(v) => setDraft({ ...activePrefs, emailEnabled: v })}
            />
          </div>

          <div className="divide-y divide-border">
            {PREF_ROWS.map((row) => (
              <div key={row.key} className="flex items-start justify-between gap-4 py-3">
                <div>
                  <Label htmlFor={`pref-${row.key}`} className="text-sm font-medium">
                    {t(`settings.notify.${row.key}`) || row.label}
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {t(`settings.notify.${row.key}.hint`) || row.hint}
                  </p>
                </div>
                <Switch
                  id={`pref-${row.key}`}
                  checked={Boolean(activePrefs[row.key])}
                  disabled={!activePrefs.emailEnabled}
                  onCheckedChange={(v) => setDraft({ ...activePrefs, [row.key]: v })}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => void handleSavePrefs()}
              disabled={savingPrefs || !draft}
              className="gap-2"
            >
              {savingPrefs && <RefreshCw className="h-4 w-4 animate-spin" />}
              {t("settings.save2Btn") || "Save preferences"}
            </Button>
            {draft && (
              <Button variant="ghost" onClick={() => setDraft(null)} disabled={savingPrefs}>
                {t("common.cancel") || "Cancel"}
              </Button>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <Info className="h-4 w-4 text-primary" />
            {t("settings.emailHelpTitle") || "How delivery works"}
          </div>
          <ul className="text-xs text-muted-foreground space-y-1 pl-2 list-disc">
            <li>
              {t("settings.emailHelp1") ||
                "Applicants receive a verification link immediately after creating an account."}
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
  );
}
