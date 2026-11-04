import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  ExternalLink,
  Filter,
  FileText,
  Activity,
  ClipboardCheck,
  Settings as SettingsIcon,
  ShieldCheck,
  MessageSquare,
} from "lucide-react";
import { toast } from "sonner";
import {
  getAppData,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  clearAllNotifications,
} from "@/lib/store.functions";
import type { Notification } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";

export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — FARM STEW IMPACT360" },
      {
        name: "description",
        content:
          "All system notifications: proposal approvals, survey syncs, reminders and user invites in FARM STEW IMPACT360.",
      },
      { property: "og:title", content: "Notifications — FARM STEW IMPACT360" },
      {
        property: "og:description",
        content:
          "All system notifications: proposal approvals, survey syncs, reminders and user invites in FARM STEW IMPACT360.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NotificationsPage,
});

const TYPE_META: Record<
  Notification["type"],
  { label: string; icon: typeof FileText; color: string }
> = {
  proposal: { label: "Proposal", icon: FileText, color: "text-blue-600 dark:text-blue-400" },
  approval: {
    label: "Approval",
    icon: ShieldCheck,
    color: "text-emerald-600 dark:text-emerald-400",
  },
  activity: { label: "Activity", icon: Activity, color: "text-amber-600 dark:text-amber-400" },
  certification: {
    label: "Certification",
    icon: ClipboardCheck,
    color: "text-purple-600 dark:text-purple-400",
  },
  report: { label: "Report", icon: ClipboardCheck, color: "text-indigo-600 dark:text-indigo-400" },
  system: { label: "System", icon: SettingsIcon, color: "text-muted-foreground" },
};

function formatRelativeTime(isoString?: string) {
  if (!isoString) return "just now";
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function NotificationsPage() {
  const fetchData = useServerFn(getAppData);
  const markReadFn = useServerFn(markNotificationRead);
  const markAllReadFn = useServerFn(markAllNotificationsRead);
  const deleteFn = useServerFn(deleteNotification);
  const clearFn = useServerFn(clearAllNotifications);
  const queryClient = useQueryClient();

  const [filter, setFilter] = useState<string>("ALL");

  const { data: appData, isLoading } = useQuery({
    queryKey: ["appData"],
    queryFn: () => fetchData(),
    refetchInterval: 8000,
  });

  const notifications: Notification[] = appData?.notifications || [];
  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered =
    filter === "ALL"
      ? notifications
      : filter === "UNREAD"
        ? notifications.filter((n) => !n.read)
        : notifications.filter((n) => n.type === filter);

  const handleMarkOne = async (id: string) => {
    try {
      await markReadFn({ data: { id } });
      queryClient.setQueryData(["appData"], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          notifications: (old.notifications || []).map((n: Notification) =>
            n.id === id ? { ...n, read: true } : n,
          ),
        };
      });
    } catch {
      toast.error("Could not mark notification");
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllReadFn();
      queryClient.setQueryData(["appData"], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          notifications: (old.notifications || []).map((n: Notification) => ({
            ...n,
            read: true,
          })),
        };
      });
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Could not mark notifications as read");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteFn({ data: { id } });
      queryClient.setQueryData(["appData"], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          notifications: (old.notifications || []).filter((n: Notification) => n.id !== id),
        };
      });
      toast.success("Notification removed");
    } catch {
      toast.error("Could not remove notification");
    }
  };

  const handleClearAll = async () => {
    if (!confirm("Clear ALL notifications? This cannot be undone.")) return;
    try {
      await clearFn();
      queryClient.setQueryData(["appData"], (old: any) =>
        old ? { ...old, notifications: [] } : old,
      );
      toast.success("All notifications cleared");
    } catch {
      toast.error("Could not clear notifications");
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
              Notifications
            </h1>
            {unreadCount > 0 && (
              <Badge className="bg-primary text-primary-foreground font-bold gap-1">
                <Bell className="h-3 w-3" /> {unreadCount} unread
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            All system activity alerts — proposal approvals, survey syncs, reminders and user
            invites.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAll}
            disabled={unreadCount === 0}
            className="gap-1.5 font-semibold"
          >
            <CheckCheck className="h-4 w-4" /> Mark all read
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleClearAll}
            disabled={notifications.length === 0}
            className="gap-1.5 text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-4 w-4" /> Clear all
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="card-elevated border-l-4 border-l-primary">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
              Total
            </p>
            <p className="font-display text-2xl font-bold mt-1">{notifications.length}</p>
          </CardContent>
        </Card>
        <Card className="card-elevated border-l-4 border-l-emerald-600">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
              Unread
            </p>
            <p className="font-display text-2xl font-bold mt-1 text-emerald-600">{unreadCount}</p>
          </CardContent>
        </Card>
        <Card className="card-elevated border-l-4 border-l-amber-600">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
              Approvals
            </p>
            <p className="font-display text-2xl font-bold mt-1">
              {notifications.filter((n) => n.type === "approval").length}
            </p>
          </CardContent>
        </Card>
        <Card className="card-elevated border-l-4 border-l-indigo-600">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
              Surveys & Reports
            </p>
            <p className="font-display text-2xl font-bold mt-1">
              {notifications.filter((n) => n.type === "report").length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2 bg-card p-3 rounded-xl border border-border">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <span className="text-xs font-semibold text-muted-foreground">Filter:</span>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-[220px] h-9 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All ({notifications.length})</SelectItem>
            <SelectItem value="UNREAD">Unread ({unreadCount})</SelectItem>
            <SelectItem value="proposal">Proposals</SelectItem>
            <SelectItem value="approval">Approvals</SelectItem>
            <SelectItem value="activity">Activities</SelectItem>
            <SelectItem value="certification">Certifications</SelectItem>
            <SelectItem value="report">Surveys & Reports</SelectItem>
            <SelectItem value="system">System</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* List */}
      <Card className="card-elevated">
        <CardHeader className="pb-3 border-b border-border">
          <CardTitle className="text-lg">All Notifications ({filtered.length})</CardTitle>
          <CardDescription>
            Real-time activity feed. New entries appear automatically as proposals, surveys and
            reminders are processed.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="max-h-[600px]">
            {filtered.length === 0 ? (
              <div className="py-16 px-4 text-center">
                <div className="mx-auto h-12 w-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground mb-3">
                  <Bell className="h-6 w-6 opacity-40" />
                </div>
                <p className="text-sm font-medium text-foreground">No notifications</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Activity alerts, proposal updates, user invites and survey syncs will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filtered.map((n) => {
                  const meta = TYPE_META[n.type] ?? TYPE_META.system;
                  const Icon = meta.icon;
                  return (
                    <div
                      key={n.id}
                      className={`p-4 flex items-start gap-3 transition-colors ${
                        n.read ? "bg-card hover:bg-muted/30" : "bg-primary/5 hover:bg-primary/10"
                      }`}
                    >
                      <div
                        className={`h-9 w-9 shrink-0 rounded-full bg-muted flex items-center justify-center ${meta.color}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          {!n.read && <span className="h-2 w-2 rounded-full bg-primary shrink-0" />}
                          <p className="text-sm font-bold text-foreground">{n.title}</p>
                          <Badge variant="outline" className="text-[10px]">
                            {meta.label}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                          {n.body || n.message}
                        </p>
                        <div className="flex items-center gap-3 mt-2 text-[11px] text-muted-foreground">
                          <span>{formatRelativeTime(n.at || n.createdAt)}</span>
                          {n.link && (
                            <Link
                              to={n.link}
                              onClick={() => handleMarkOne(n.id)}
                              className="inline-flex items-center text-primary hover:underline font-medium"
                            >
                              View <ExternalLink className="h-3 w-3 ml-0.5" />
                            </Link>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {!n.read && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-foreground"
                            title="Mark as read"
                            onClick={() => handleMarkOne(n.id)}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          title="Delete"
                          onClick={() => handleDelete(n.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
