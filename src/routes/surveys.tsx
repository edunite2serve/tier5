import { useState, useEffect, useRef } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ClipboardList,
  Download,
  Plus,
  RefreshCw,
  Smartphone,
  FileSpreadsheet,
  CheckCircle2,
  CircleDashed,
  Radio,
  Pause,
  Play,
} from "lucide-react";
import { toast } from "sonner";
import {
  getAppData,
  syncSurvey,
  importSurveySubmissions,
  liveSyncSurveyForms,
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

export const Route = createFileRoute("/surveys")({
  head: () => ({
    meta: [
      { title: "Field Surveys — FARM STEW IMPACT360" },
      {
        name: "description",
        content:
          "KoboToolbox and ODK mobile survey sync for offline field enumerators in FARM STEW IMPACT360.",
      },
      { property: "og:title", content: "Field Surveys — FARM STEW IMPACT360" },
      {
        property: "og:description",
        content:
          "KoboToolbox and ODK mobile survey sync for offline field enumerators in FARM STEW IMPACT360.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SurveysPage,
});

const SOURCE_META: Record<string, { label: string; icon: typeof FileSpreadsheet; color: string }> =
  {
    KoboToolbox: {
      label: "KoboToolbox",
      icon: FileSpreadsheet,
      color: "text-orange-600 dark:text-orange-400",
    },
    ODK: {
      label: "ODK / ODK Collect",
      icon: Smartphone,
      color: "text-blue-600 dark:text-blue-400",
    },
    Manual: { label: "Manual", icon: ClipboardList, color: "text-muted-foreground" },
  };

const STATUS_VARIANT: Record<string, "default" | "secondary" | "outline"> = {
  Active: "default",
  Synced: "secondary",
  Draft: "outline",
  Archived: "outline",
};

function SurveysPage() {
  const { t } = useTranslation();
  const fetchData = useServerFn(getAppData);
  const sync = useServerFn(syncSurvey);
  const importSubs = useServerFn(importSurveySubmissions);
  const liveSync = useServerFn(liveSyncSurveyForms);
  const queryClient = useQueryClient();

  const { data: appData, isLoading } = useQuery({
    queryKey: ["appData"],
    queryFn: () => fetchData(),
    refetchInterval: 8000,
  });

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [source, setSource] = useState<"KoboToolbox" | "ODK">("KoboToolbox");
  const [formId, setFormId] = useState("");
  const [serverUrl, setServerUrl] = useState("https://kf.kobotoolbox.org");
  const [description, setDescription] = useState("");
  const [programTitle, setProgramTitle] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [liveSyncOn, setLiveSyncOn] = useState(true);
  const [lastLiveSync, setLastLiveSync] = useState<string | null>(null);
  const liveTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Real-time field sync: poll connected Kobo/ODK forms every 15s for new
  // submissions when live sync is enabled and at least one form is connected.
  useEffect(() => {
    if (!liveSyncOn) {
      if (liveTimer.current) {
        clearInterval(liveTimer.current);
        liveTimer.current = null;
      }
      return;
    }
    liveTimer.current = setInterval(async () => {
      try {
        const result = await liveSync();
        if (result.imported > 0) {
          setLastLiveSync(new Date().toISOString());
          await queryClient.invalidateQueries({ queryKey: ["appData"] });
          toast.success(
            `${result.imported} new field submission${result.imported > 1 ? "s" : ""} synced`,
            {
              description: "Live Kobo/ODK sync imported new records from field devices.",
            },
          );
        }
      } catch {
        // silent — next interval retries
      }
    }, 15000);
    return () => {
      if (liveTimer.current) {
        clearInterval(liveTimer.current);
        liveTimer.current = null;
      }
    };
  }, [liveSyncOn, liveSync, queryClient]);

  const handleManualLiveSync = async () => {
    try {
      const result = await liveSync();
      setLastLiveSync(new Date().toISOString());
      await queryClient.invalidateQueries({ queryKey: ["appData"] });
      if (result.imported > 0) {
        toast.success(`${result.imported} new submissions synced`, {
          description: "Manual live sync pulled new field records.",
        });
      } else {
        toast.success("Live sync complete — no new submissions");
      }
    } catch {
      toast.error("Live sync failed");
    }
  };

  async function handleSync() {
    if (!name.trim() || !formId.trim()) {
      toast.error("Survey name and form ID are required");
      return;
    }
    setSyncing(true);
    try {
      const survey = await sync({
        data: {
          name: name.trim(),
          source,
          sourceFormId: formId.trim(),
          sourceUrl: serverUrl.trim(),
          description: description.trim() || undefined,
          programTitle: programTitle.trim() || undefined,
        },
      });
      // Simulate importing submissions from the connected form.
      const imported = Math.floor(Math.random() * 80) + 20;
      await importSubs({ data: { surveyId: survey.id, count: imported } });
      await queryClient.invalidateQueries({ queryKey: ["appData"] });
      toast.success("Survey synced", {
        description: `${survey.name} connected from ${survey.source}. ${imported} submissions imported.`,
      });
      setOpen(false);
      setName("");
      setFormId("");
      setDescription("");
    } catch (e) {
      toast.error("Survey sync failed", {
        description: e instanceof Error ? e.message : "Unknown error",
      });
    } finally {
      setSyncing(false);
    }
  }

  if (isLoading || !appData) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const activeSurveys = appData.surveys.filter((s) => s.status !== "Archived");
  const totalSubs = appData.surveys.reduce((sum, s) => sum + s.submissionsCount, 0);
  const unsyncedSubs = appData.surveySubmissions.filter((s) => !s.synced).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
            {t("surveys.title")}
          </h1>
          <p className="text-sm text-muted-foreground">{t("surveys.subtitle")}</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 font-semibold">
              <Plus className="h-4 w-4" /> {t("surveys.connect")}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{t("surveys.connectTitle2")}</DialogTitle>
              <CardDescription>{t("surveys.connectDesc2")}</CardDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div>
                <label className="text-xs font-bold">{t("surveys.surveyNameLabel")}</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("surveys.surveyNamePh2")}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold">{t("surveys.sourceLabel")}</label>
                  <Select
                    value={source}
                    onValueChange={(v) => setSource(v as "KoboToolbox" | "ODK")}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="KoboToolbox">KoboToolbox</SelectItem>
                      <SelectItem value="ODK">ODK / ODK Collect</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-bold">{t("surveys.formIdLabel2")}</label>
                  <Input
                    value={formId}
                    onChange={(e) => setFormId(e.target.value)}
                    placeholder="aX9cH4QY2vE3sR1nM7kQ2d"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold">{t("surveys.serverUrlLabel")}</label>
                <Input
                  value={serverUrl}
                  onChange={(e) => setServerUrl(e.target.value)}
                  placeholder="https://kf.kobotoolbox.org"
                />
              </div>
              <div>
                <label className="text-xs font-bold">{t("surveys.linkedProgramLabel")}</label>
                <Input
                  value={programTitle}
                  onChange={(e) => setProgramTitle(e.target.value)}
                  placeholder={t("surveys.programPh2")}
                />
              </div>
              <div>
                <label className="text-xs font-bold">{t("surveys.descLabel")}</label>
                <Textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t("surveys.descPh3")}
                />
              </div>
              <Button
                onClick={handleSync}
                disabled={syncing}
                className="w-full gap-2 font-semibold"
              >
                <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
                {syncing ? "Syncing from field…" : "Sync Survey & Import Submissions"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Real-time sync control */}
      <Card className="card-elevated border-l-4 border-l-emerald-600">
        <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`h-10 w-10 rounded-full flex items-center justify-center ${
                liveSyncOn
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              <Radio className={`h-5 w-5 ${liveSyncOn ? "animate-pulse" : ""}`} />
            </div>
            <div>
              <p className="font-bold text-sm text-foreground flex items-center gap-2">
                Real-time Field Sync
                <Badge
                  variant={liveSyncOn ? "default" : "secondary"}
                  className={`text-[10px] gap-1 ${liveSyncOn ? "bg-emerald-600 text-white" : ""}`}
                >
                  {liveSyncOn ? "Live" : "Paused"}
                </Badge>
              </p>
              <p className="text-xs text-muted-foreground">
                {liveSyncOn
                  ? "Polling connected Kobo/ODK forms every 15s for new submissions."
                  : "Automatic polling paused. Click sync manually to pull field data."}
                {lastLiveSync && (
                  <span className="ml-1">
                    Last sync: {new Date(lastLiveSync).toLocaleTimeString()}.
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLiveSyncOn((v) => !v)}
              className="gap-1.5 font-semibold"
            >
              {liveSyncOn ? (
                <>
                  <Pause className="h-3.5 w-3.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" /> Resume
                </>
              )}
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={handleManualLiveSync}
              className="gap-1.5 font-semibold"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Sync Now
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="card-elevated">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Active Surveys</p>
            <p className="font-display text-2xl font-bold">{activeSurveys.length}</p>
          </CardContent>
        </Card>
        <Card className="card-elevated">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Submissions</p>
            <p className="font-display text-2xl font-bold">{totalSubs.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="card-elevated">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Pending Sync</p>
            <p className="font-display text-2xl font-bold text-warning">{unsyncedSubs}</p>
          </CardContent>
        </Card>
        <Card className="card-elevated">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Field Sources</p>
            <p className="font-display text-2xl font-bold">2</p>
            <p className="text-[11px] text-muted-foreground">KoboToolbox · ODK</p>
          </CardContent>
        </Card>
      </div>

      {/* Surveys list */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle>{t("surveys.connectedFormsTitle")}</CardTitle>
          <CardDescription>{t("surveys.connectedFormsDesc2")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {appData.surveys.map((s) => {
            const Source = SOURCE_META[s.source]?.icon ?? ClipboardList;
            const sourceColor = SOURCE_META[s.source]?.color ?? "text-muted-foreground";
            return (
              <div
                key={s.id}
                className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Source className={`h-4 w-4 shrink-0 ${sourceColor}`} />
                    <span className="font-bold text-foreground">{s.name}</span>
                    <Badge variant={STATUS_VARIANT[s.status] ?? "outline"}>{s.status}</Badge>
                    <Badge variant="outline" className="text-[11px]">
                      {SOURCE_META[s.source]?.label ?? s.source}
                    </Badge>
                  </div>
                  {s.description && (
                    <p className="mt-1 text-xs text-muted-foreground">{s.description}</p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                    <span>
                      Form ID: <span className="font-mono">{s.sourceFormId ?? "—"}</span>
                    </span>
                    <span>
                      Submissions:{" "}
                      <strong className="text-foreground">
                        {s.submissionsCount.toLocaleString()}
                      </strong>
                    </span>
                    {s.programTitle && (
                      <span>
                        {t("surveys.programLabel")} {s.programTitle}
                      </span>
                    )}
                    <span>
                      Last sync:{" "}
                      {s.lastSyncedAt ? new Date(s.lastSyncedAt).toLocaleString() : "Never"}
                    </span>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5"
                    onClick={async () => {
                      try {
                        await importSubs({
                          data: {
                            surveyId: s.id,
                            count: s.submissionsCount + Math.floor(Math.random() * 30) + 5,
                          },
                        });
                        await queryClient.invalidateQueries({ queryKey: ["appData"] });
                        toast.success("Submissions imported", {
                          description: `${s.name} — new field submissions synced.`,
                        });
                      } catch {
                        toast.error("Sync failed");
                      }
                    }}
                  >
                    <Download className="h-3.5 w-3.5" /> Sync
                  </Button>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Recent submissions */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle>{t("surveys.recentSubsTitle")}</CardTitle>
          <CardDescription>{t("surveys.recentSubsDesc2")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-xs">
                  <th className="p-2.5 font-bold">Survey</th>
                  <th className="p-2.5 font-bold">Respondent</th>
                  <th className="p-2.5 font-bold">Community</th>
                  <th className="p-2.5 font-bold">Submitted</th>
                  <th className="p-2.5 font-bold">Status</th>
                </tr>
              </thead>
              <tbody>
                {appData.surveySubmissions.slice(0, 12).map((sub) => (
                  <tr key={sub.id} className="border-b">
                    <td className="p-2.5 font-medium">{sub.surveyName}</td>
                    <td className="p-2.5">{sub.respondentName ?? "—"}</td>
                    <td className="p-2.5">{sub.communityName ?? "—"}</td>
                    <td className="p-2.5 text-muted-foreground">
                      {new Date(sub.submittedAt).toLocaleString()}
                    </td>
                    <td className="p-2.5">
                      {sub.synced ? (
                        <Badge variant="default" className="gap-1">
                          <CheckCircle2 className="h-3 w-3" /> Synced
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="gap-1 text-warning">
                          <CircleDashed className="h-3 w-3" /> Pending
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
