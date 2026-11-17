import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Lock, Mail, Tractor, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { useTranslation } from "@/lib/i18n-provider";
import { LanguageSwitcher } from "@/components/language-switcher";

export const Route = createFileRoute("/login")({
  beforeLoad: () => {
    // public route; no redirect
  },
  head: () => ({
    meta: [
      { title: "Sign in — FARM STEW IMPACT360" },
      {
        name: "description",
        content: "Secure sign in to FARM STEW IMPACT360 — Integrated Program Management System.",
      },
      { property: "og:title", content: "Sign in — FARM STEW IMPACT360" },
      {
        property: "og:description",
        content: "Secure sign in to FARM STEW IMPACT360 — Integrated Program Management System.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { t } = useTranslation();
  const { signIn, resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [resetMode, setResetMode] = useState(false);

  const timedOut =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("reason") === "timeout";

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (resetMode) {
        await resetPassword(email);
        toast.success(t("auth.resetSuccessTitle"), {
          description: t("auth.resetSuccessDesc"),
        });
        setResetMode(false);
      } else {
        await signIn(email, password);
        toast.success(t("auth.welcomeBack"));
        window.location.assign("/dashboard");
      }
    } catch (err) {
      toast.error(t("auth.signInFailed"), {
        description: err instanceof Error ? err.message : "Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel — hidden on mobile, shown on large screens */}
      <div className="relative hidden flex-col justify-between brand-gradient p-8 lg:flex lg:p-12">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white p-2 shadow-md">
            <img
              src="https://vibe.filesafe.space/1793728712642148316/attachments/a0c0c51e-7876-4a39-93bb-046ac67307b2.png"
              alt="FARM STEW"
              className="h-12 w-auto object-contain"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-display text-2xl font-black leading-tight text-white">FARM STEW</p>
              <span className="rounded bg-white/20 px-1.5 py-0.5 text-xs font-bold text-white tracking-wide">
                IMPACT360
              </span>
            </div>
            <p className="text-xs text-white/90">Integrated Program Management</p>
          </div>
        </div>
        <div className="max-w-md space-y-6">
          <h1 className="font-display text-3xl lg:text-4xl font-bold leading-tight">
            Fighting Hunger.
            <br />
            Saving Lives.
            <br />
            Restoring Hope.
          </h1>
          <p className="text-sm text-white/80">
            Manage three-year programme proposals, community engagement, household certification,
            monitoring, budgets and reporting — across countries, districts and communities.
          </p>
          <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-6">
            {[
              ["5", "Countries"],
              ["24", "Communities"],
              ["1,200", "Households"],
            ].map(([n, l]) => (
              <div key={l} className="rounded-xl bg-white/10 p-4 backdrop-blur">
                <p className="font-display text-2xl font-bold">{n}</p>
                <p className="text-xs text-white/70">{l}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs text-white/60">
          Fight Hunger · Save Lives · Alleviate Poverty · Restore Hope · Promote Self-reliance
        </p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center bg-surface p-4 sm:p-6">
        <div className="w-full max-w-sm">
          <div className="mb-6 lg:hidden">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-white p-1.5 shadow-sm border">
                <img
                  src="https://vibe.filesafe.space/1793728712642148316/attachments/1a139a3a-6346-40a5-9217-eff9cf95c6fb.png"
                  alt="FARM STEW"
                  className="h-10 w-auto object-contain"
                />
              </div>
              <div>
                <p className="font-display text-lg font-bold text-foreground">FARM STEW</p>
                <p className="text-xs text-muted-foreground">Program Management</p>
              </div>
            </div>
          </div>

          <h2 className="font-display text-2xl font-bold text-foreground">
            {resetMode ? "Reset your password" : "Sign in to your account"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {resetMode
              ? "Enter your email and we'll send a secure reset link."
              : "Enter your credentials to access the management system."}
          </p>

          {timedOut && !resetMode && (
            <div className="mt-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-700 dark:text-amber-300">
              Your session was signed out due to inactivity. Please sign in again to continue.
            </div>
          )}

          <Card className="mt-6 card-elevated">
            <CardContent className="p-6">
              <form onSubmit={onSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium text-foreground">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-9"
                      placeholder="you@farmstew.org"
                    />
                  </div>
                </div>

                {!resetMode && (
                  <>
                    <div className="space-y-2">
                      <label htmlFor="password" className="text-sm font-medium text-foreground">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="password"
                          type={show ? "text" : "password"}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="pl-9 pr-9"
                          placeholder="••••••••"
                        />
                        <button
                          type="button"
                          onClick={() => setShow((s) => !s)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          aria-label={show ? "Hide password" : "Show password"}
                        >
                          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="remember"
                          checked={remember}
                          onCheckedChange={(v) => setRemember(Boolean(v))}
                        />
                        <label htmlFor="remember" className="text-sm text-muted-foreground">
                          Remember me
                        </label>
                      </div>
                      <button
                        type="button"
                        onClick={() => setResetMode(true)}
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                  </>
                )}

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {resetMode ? "Send reset link" : "Sign in"}
                </Button>

                {resetMode && (
                  <button
                    type="button"
                    onClick={() => setResetMode(false)}
                    className="w-full text-center text-sm text-muted-foreground hover:text-foreground"
                  >
                    Back to sign in
                  </button>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

void redirect;
