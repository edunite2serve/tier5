import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquare, Smartphone, Send, Trash2, Plus, CalendarClock } from "lucide-react";
import { toast } from "sonner";
import {
  getAppData,
  scheduleReminderFn,
  sendReminderFn,
  deleteReminderFn,
} from "@/lib/store.functions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useTranslation } from "@/lib/i18n-provider";

export const Route = createFileRoute("/reminders")({
  head: () => ({
    meta: [
      { title: "Reminders — FARM STEW IMPACT360" },
      {
        name: "description",
        content:
          "Automated SMS and WhatsApp reminders for household coaching visits, VSLA meetings and training sessions.",
      },
      { property: "og:title", content: "Reminders — FARM STEW IMPACT360" },
      {
        property: "og:description",
        content:
          "Automated SMS and WhatsApp reminders for household coaching visits, VSLA meetings and training sessions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RemindersPage,
});

const STATUS_VARIANT: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  Scheduled: "secondary",
  Sent: "default",
  Delivered: "default",
  Failed: "destructive",
};

function statusTone(status: string) {
  if (status === "Delivered") return "text-success";
  if (status === "Sent") return "text-primary";
  if (status === "Failed") return "text-destructive";
  return "text-muted-foreground";
}

function RemindersPage() {
  const { t } = useTranslation();
  const fetchData = useServerFn(getAppData);
  const schedule = useServerFn(scheduleReminderFn);
  const send = useServerFn(sendReminderFn);
  const remove = useServerFn(deleteReminderFn);
  const queryClient = useQueryClient();

  const { data: appData, isLoading } = useQuery({
    queryKey: ["appData"],
    queryFn: () => fetchData(),
  });

  const [open, setOpen] = useState(false);
  const [channel, setChannel] = useState<"SMS" | "WhatsApp">("WhatsApp");
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("+265 ");
  const [message, setMessage] = useState(
    "FARM STEW reminder: Your household coaching visit is scheduled. Please be available.",
  );
  const [relatedType, setRelatedType] = useState<
    "Coaching Visit" | "VSLA Meeting" | "Training Session" | "Certification" | "Other"
  >("Coaching Visit");
  const [communityName, setCommunityName] = useState("");
  const [scheduledAt, setScheduledAt] = useState(() => {
    const d = new Date(Date.now() + 24 * 3600 * 1000);
    return d.toISOString().slice(0, 16);
  });
  const [scheduling, setScheduling] = useState(false);

  async function handleSchedule() {
    if (!recipientName.trim() || !recipientPhone.trim()) {
      toast.error("Recipient name and phone are required");
      return;
    }
    setScheduling(true);
    try {
      await schedule({
        data: {
          channel,
          recipientName: recipientName.trim(),
          recipientPhone: recipientPhone.trim(),
          message: message.trim(),
          relatedType,
          communityName: communityName.trim() || undefined,
          scheduledAt: new Date(scheduledAt).toISOString(),
        },
      });
      await queryClient.invalidateQueries({ queryKey: ["appData"] });
      toast.success("Reminder scheduled", {
        description: `${channel} reminder to ${recipientName} queued for ${relatedType}.`,
      });
      setOpen(false);
      setRecipientName("");
      setRecipientPhone("+265 ");
      setCommunityName("");
    } catch (e) {
      toast.error("Scheduling failed", {
        description: e instanceof Error ? e.message : "Unknown error",
      });
    } finally {
      setScheduling(false);
    }
  }

  if (isLoading || !appData) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const scheduled = appData.reminders.filter((r) => r.status === "Scheduled");
  const sent = appData.reminders.filter((r) => r.status === "Sent" || r.status === "Delivered");
  const failed = appData.reminders.filter((r) => r.status === "Failed");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
            {t("reminders.title")}
          </h1>
          <p className="text-sm text-muted-foreground">{t("reminders.subtitle")}</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 font-semibold">
              <Plus className="h-4 w-4" /> {t("reminders.schedule")}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{t("reminders.scheduleTitle2")}</DialogTitle>
              <CardDescription>{t("reminders.scheduleDesc3")}</CardDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold">{t("reminders.channelLabel")}</label>
                  <Select
                    value={channel}
                    onValueChange={(v) => setChannel(v as "SMS" | "WhatsApp")}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                      <SelectItem value="SMS">SMS</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-bold">{t("reminders.relatedLabel")}</label>
                  <Select
                    value={relatedType}
                    onValueChange={(v) =>
                      setRelatedType(
                        v as
                          | "Coaching Visit"
                          | "VSLA Meeting"
                          | "Training Session"
                          | "Certification"
                          | "Other",
                      )
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Coaching Visit">{t("reminders.coachingVisit")}</SelectItem>
                      <SelectItem value="VSLA Meeting">{t("reminders.vslaMeeting")}</SelectItem>
                      <SelectItem value="Training Session">
                        {t("reminders.trainingSession")}
                      </SelectItem>
                      <SelectItem value="Certification">{t("reminders.certification")}</SelectItem>
                      <SelectItem value="Other">{t("reminders.other")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold">Recipient Name</label>
                <Input
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="e.g. Banda Family / Kaphuka VSLA Group"
                />
              </div>
              <div>
                <label className="text-xs font-bold">Recipient Phone (international format)</label>
                <Input
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  placeholder="+265 991 22 33 44"
                />
              </div>
              <div>
                <label className="text-xs font-bold">{t("reminders.communityLabel")}</label>
                <Input
                  value={communityName}
                  onChange={(e) => setCommunityName(e.target.value)}
                  placeholder={t("reminders.communityPh2")}
                />
              </div>
              <div>
                <label className="text-xs font-bold">{t("reminders.messageLabel")}</label>
                <Textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={1600}
                />
                <p className="mt-1 text-[11px] text-muted-foreground">{message.length}/1600</p>
              </div>
              <div>
                <label className="text-xs font-bold">Send At</label>
                <Input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                />
              </div>
              <Button
                onClick={handleSchedule}
                disabled={scheduling}
                className="w-full gap-2 font-semibold"
              >
                <CalendarClock className="h-4 w-4" />
                {scheduling ? "Scheduling…" : "Schedule Reminder"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="card-elevated">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Scheduled</p>
              <p className="font-display text-2xl font-bold">{scheduled.length}</p>
            </div>
            <CalendarClock className="h-7 w-7 text-warning" />
          </CardContent>
        </Card>
        <Card className="card-elevated">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Sent / Delivered</p>
              <p className="font-display text-2xl font-bold text-success">{sent.length}</p>
            </div>
            <Send className="h-7 w-7 text-success" />
          </CardContent>
        </Card>
        <Card className="card-elevated">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Failed</p>
              <p className="font-display text-2xl font-bold text-destructive">{failed.length}</p>
            </div>
            <MessageSquare className="h-7 w-7 text-destructive" />
          </CardContent>
        </Card>
        <Card className="card-elevated">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Channels</p>
              <p className="font-display text-2xl font-bold">SMS · WhatsApp</p>
            </div>
            <Smartphone className="h-7 w-7 text-primary" />
          </CardContent>
        </Card>
      </div>

      {/* Reminders list */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle>{t("reminders.queueTitle")}</CardTitle>
          <CardDescription>{t("reminders.queueDesc2")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {appData.reminders.map((r) => (
            <div
              key={r.id}
              className="flex flex-col gap-2 rounded-xl border border-border p-4 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {r.channel === "WhatsApp" ? (
                    <Badge className="gap-1 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      <MessageSquare className="h-3 w-3" /> WhatsApp
                    </Badge>
                  ) : (
                    <Badge className="gap-1 bg-blue-500/15 text-blue-600 dark:text-blue-400">
                      <Smartphone className="h-3 w-3" /> SMS
                    </Badge>
                  )}
                  <Badge variant={STATUS_VARIANT[r.status] ?? "outline"}>{r.status}</Badge>
                  <Badge variant="outline" className="text-[11px]">
                    {r.relatedType}
                  </Badge>
                  {r.communityName && (
                    <Badge variant="outline" className="text-[11px]">
                      {r.communityName}
                    </Badge>
                  )}
                </div>
                <p className="mt-2 text-sm font-semibold text-foreground">{r.recipientName}</p>
                <p className="text-xs text-muted-foreground">{r.recipientPhone}</p>
                <p className="mt-2 rounded-lg bg-muted/40 p-2 text-xs text-foreground">
                  {r.message}
                </p>
                <div className="mt-2 flex flex-wrap gap-x-4 text-[11px] text-muted-foreground">
                  <span>Scheduled: {new Date(r.scheduledAt).toLocaleString()}</span>
                  {r.sentAt && (
                    <span className={statusTone(r.status)}>
                      Sent: {new Date(r.sentAt).toLocaleString()}
                    </span>
                  )}
                  {r.providerResponse && (
                    <span>
                      Provider: <span className="font-mono">{r.providerResponse}</span>
                    </span>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                {r.status === "Scheduled" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5"
                    onClick={async () => {
                      try {
                        await send({ data: { id: r.id } });
                        await queryClient.invalidateQueries({ queryKey: ["appData"] });
                        toast.success("Reminder sent", {
                          description: `${r.channel} message dispatched to ${r.recipientName}.`,
                        });
                      } catch {
                        toast.error("Send failed");
                      }
                    }}
                  >
                    <Send className="h-3.5 w-3.5" /> Send Now
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={async () => {
                    await remove({ data: { id: r.id } });
                    await queryClient.invalidateQueries({ queryKey: ["appData"] });
                    toast.success("Reminder deleted");
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
