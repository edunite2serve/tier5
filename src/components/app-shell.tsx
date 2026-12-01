import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  FileText,
  Users,
  MapPin,
  ClipboardCheck,
  BarChart3,
  Settings,
  Bell,
  LogOut,
  Menu,
  Sun,
  Moon,
  Search,
  Tractor,
  ClipboardList,
  MessageSquare,
  Lock,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { useTranslation } from "@/lib/i18n-provider";
import { LanguageSwitcher } from "@/components/language-switcher";
import { LanguageDetectionBanner, OfflineCacheIndicator } from "@/components/language-detection";
import { NotificationBell } from "@/components/notification-bell";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";

const NAV = [
  { to: "/dashboard", label: "nav.dashboard", icon: LayoutDashboard, roles: ["*"] },
  { to: "/proposals", label: "nav.proposals", icon: FileText, roles: ["*"] },
  { to: "/implementation", label: "nav.implementation", icon: Tractor, roles: ["*"] },
  { to: "/monitoring", label: "nav.monitoring", icon: BarChart3, roles: ["*"] },
  { to: "/reports", label: "nav.reports", icon: ClipboardCheck, roles: ["*"] },
  { to: "/communities", label: "nav.communities", icon: MapPin, roles: ["*"] },
  { to: "/surveys", label: "nav.surveys", icon: ClipboardList, roles: ["*"] },
  { to: "/reminders", label: "nav.reminders", icon: MessageSquare, roles: ["*"] },
  { to: "/notifications", label: "nav.notifications", icon: Bell, roles: ["*"] },
  { to: "/users", label: "nav.users", icon: Users, roles: ["Superadmin", "System Administrator"] },
  {
    to: "/settings",
    label: "nav.settings",
    icon: Settings,
    roles: ["Superadmin", "System Administrator"],
  },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function canAccess(roles: string[], userRole: string) {
  return roles.includes("*") || roles.includes(userRole);
}

export function AppShell({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  if (!user) return <>{children}</>;

  const SidebarContent = (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center gap-3 border-b border-sidebar-border px-6 py-4">
        <img
          src="https://vibe.filesafe.space/1793728712642148316/attachments/a0c0c51e-7876-4a39-93bb-046ac67307b2.png"
          alt="FARM STEW Logo"
          className="h-10 w-auto object-contain bg-white rounded p-1"
        />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate font-display text-base font-bold leading-tight">
              {t("shell.brand")}
            </span>
            <span className="rounded bg-emerald-500/20 px-1 py-0.2 text-[10px] font-bold text-emerald-400">
              {t("shell.product")}
            </span>
          </div>
          <p className="truncate text-xs text-sidebar-foreground/70">{t("shell.tagline")}</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {user.role === "Applicant" ? (
          <Link
            to="/proposals/new"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.9375rem] font-medium transition-colors bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
          >
            <FileText className="h-5 w-5 shrink-0" />
            <span className="truncate">{t("wizard.formTitle") || "Proposal Application Form"}</span>
          </Link>
        ) : (
          NAV.filter((n) => canAccess(n.roles, user.role)).map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.9375rem] font-medium transition-colors",
                  active
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="truncate">{t(item.label)}</span>
              </Link>
            );
          })
        )}
      </nav>
      <div className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <Avatar>
            <AvatarFallback style={{ backgroundColor: user.avatarColor }}>
              {initials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-sidebar-foreground/60">{user.role}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              signOut();
              window.location.assign("/login");
            }}
            className="text-sidebar-foreground/60 hover:text-sidebar-foreground"
            aria-label={t("auth.signOut")}
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{SidebarContent}</aside>

      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <header className="flex h-14 items-center gap-2 sm:gap-4 border-b border-border bg-card px-3 lg:px-6">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                aria-label={t("shell.openMenu")}
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 sm:w-80 p-0">
              <SheetTitle className="sr-only">{t("nav.dashboard")}</SheetTitle>
              {SidebarContent}
            </SheetContent>
          </Sheet>
          <div className="relative hidden flex-1 max-w-md md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder={t("nav.search")} className="pl-9" />
          </div>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <div className="hidden lg:block">
              <OfflineCacheIndicator />
            </div>
            <LanguageSwitcher />
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={t("shell.toggleTheme")}
              title={t("shell.toggleTheme")}
            >
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <NotificationBell />
          </div>
        </header>
        <LanguageDetectionBanner />
        <main className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-6 min-w-0">{children}</main>
      </div>
    </div>
  );
}

export function AuthenticatedLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const { t } = useTranslation();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // Public routes that do NOT require login.
  const PUBLIC_PREFIXES = [
    "/login",
    "/register",
    "/verify-email",
    "/forgot-password",
    "/reset-password",
  ];
  const isPublicRoute =
    pathname === "/" || PUBLIC_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"));

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  // If user is on a public page, render without sidebar portal shell
  if (isPublicRoute) {
    return <>{children}</>;
  }

  // If accessing portal routes while not logged in, show access barrier
  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-muted/20 px-4 text-center">
        <div className="max-w-md space-y-4 p-8 rounded-2xl border border-border bg-card shadow-lg">
          <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <Lock className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground">
              {t("shell.portalLoginRequired")}
            </h2>
            <p className="text-xs text-muted-foreground mt-1">{t("shell.portalLoginDesc")}</p>
          </div>
          <Button asChild className="w-full font-bold">
            <Link to="/login">{t("shell.proceedLogin")}</Link>
          </Button>
          <div>
            <Link to="/" className="text-xs text-muted-foreground hover:underline">
              {t("shell.returnPublic")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <AppShell>{children}</AppShell>;
}
