import { useState } from "react";
import { Bell, Check, ExternalLink, Trash2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAppData, markNotificationRead, markAllNotificationsRead } from "@/lib/store.functions";
import type { Notification } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";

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

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ["app-data"],
    queryFn: () => getAppData(),
    refetchInterval: 5000,
  });

  const markReadFn = useServerFn(markNotificationRead);
  const markAllReadFn = useServerFn(markAllNotificationsRead);

  const notifications: Notification[] = data?.notifications || [];
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkOne = async (id: string) => {
    try {
      await markReadFn({ data: { id } });
      queryClient.setQueryData(["app-data"], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          notifications: (old.notifications || []).map((n: Notification) =>
            n.id === id ? { ...n, read: true } : n,
          ),
        };
      });
    } catch {
      // silent
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllReadFn();
      queryClient.setQueryData(["app-data"], (old: any) => {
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

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative text-foreground hover:bg-muted"
          aria-label={`Notifications (${unreadCount} unread)`}
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span
              className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#4F8A3D] px-1 text-[11px] font-bold text-white shadow-sm ring-2 ring-background"
              aria-label={`${unreadCount} unread`}
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 sm:w-96 p-0 shadow-xl border-border">
        <div className="flex items-center justify-between border-b border-border px-4 py-3 bg-muted/40">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-foreground">Notifications</span>
            {unreadCount > 0 ? (
              <Badge className="bg-[#4F8A3D] text-white hover:bg-[#4F8A3D] text-xs px-2 py-0.5">
                {unreadCount} new
              </Badge>
            ) : (
              <Badge variant="outline" className="text-xs text-muted-foreground">
                All caught up
              </Badge>
            )}
          </div>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkAll}
              className="h-7 px-2 text-xs text-[#4F8A3D] hover:text-[#4F8A3D] hover:bg-[#4F8A3D]/10"
            >
              <Check className="h-3 w-3 mr-1" />
              Mark all read
            </Button>
          )}
        </div>

        <ScrollArea className="max-h-[380px]">
          {notifications.length === 0 ? (
            <div className="py-10 px-4 text-center">
              <div className="mx-auto h-10 w-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground mb-2">
                <Bell className="h-5 w-5 opacity-40" />
              </div>
              <p className="text-sm font-medium text-foreground">No notifications yet</p>
              <p className="text-xs text-muted-foreground mt-1">
                Activity alerts, proposal updates, user invites, and survey syncs will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {notifications.slice(0, 8).map((n) => (
                <div
                  key={n.id}
                  className={`p-3 transition-colors ${
                    n.read
                      ? "bg-card hover:bg-muted/30"
                      : "bg-emerald-500/5 hover:bg-emerald-500/10"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {!n.read && (
                          <span
                            className="h-2 w-2 rounded-full bg-[#4F8A3D] shrink-0"
                            title="Unread"
                          />
                        )}
                        <p className="text-xs font-semibold text-foreground truncate">{n.title}</p>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                        {n.body || n.message}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5 text-[11px] text-muted-foreground">
                        <span>{formatRelativeTime(n.at || n.createdAt)}</span>
                        {n.link && (
                          <Link
                            to={n.link}
                            onClick={() => {
                              handleMarkOne(n.id);
                              setOpen(false);
                            }}
                            className="inline-flex items-center text-[#4F8A3D] hover:underline font-medium"
                          >
                            View <ExternalLink className="h-3 w-3 ml-0.5" />
                          </Link>
                        )}
                      </div>
                    </div>
                    {!n.read && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-muted-foreground hover:text-foreground shrink-0"
                        title="Mark as read"
                        onClick={() => handleMarkOne(n.id)}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        <div className="border-t border-border p-2">
          <Link
            to="/notifications"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-1.5 w-full rounded-md py-2 text-xs font-semibold text-[#4F8A3D] hover:bg-[#4F8A3D]/10 transition-colors"
          >
            <Bell className="h-3.5 w-3.5" />
            View all notifications
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
