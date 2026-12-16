import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Lock, Mail, Loader2, ArrowLeft, Sun, Moon } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useTranslation } from "@/lib/i18n-provider";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useTheme } from "@/lib/theme";
import { FARM_STEW_LOGO_URL } from "@/lib/export-document";

export const Route = createFileRoute("/login")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { email?: string; reason?: string; mode?: string } => ({
    ...(typeof search["email"] === "string" ? { email: search["email"] } : {}),
    ...(typeof search["reason"] === "string" ? { reason: search["reason"] } : {}),
    ...(typeof search["mode"] === "string" ? { mode: search["mode"] } : {}),
  }),
  beforeLoad: () => {
    // public route; no redirect
  },
  head: () => ({
    meta: [
      { title: "Portal Sign In — FARM STEW Tier 5" },
      {
        name: "description",
        content:
          "Secure sign in to FARM STEW Tier 5 — Integrated Program Management & Statistical Intelligence Platform.",
      },
      { property: "og:title", content: "Portal Sign In — FARM STEW Tier 5" },
      {
        property: "og:description",
        content:
          "Secure sign in to FARM STEW Tier 5 — Integrated Program Management & Statistical Intelligence Platform.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { t } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const { signIn, resetPassword } = useAuth();
  const navigate = useNavigate();
  const search = Route.useSearch();
  const [email, setEmail] = useState(search.email || "");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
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
        toast.success(t("auth.resetSent") || "Password reset link sent", {
          description:
            t("auth.resetSentDesc") ||
            "Please check your inbox for instructions to reset your password.",
        });
        setResetMode(false);
      } else {
        const user = await signIn(email, password);
        toast.success(t("auth.welcomeBack") || "Welcome back");
        // Redirect applicants to the proposal form; admins to dashboard
        if (user.role === "Applicant") {
          navigate({ to: "/proposals/new" });
        } else {
          navigate({ to: "/dashboard" });
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Sign in failed";
      if (msg === "EMAIL_NOT_VERIFIED") {
        toast.error(t("auth.emailNotVerified") || "Email not verified", {
          description:
            t("auth.emailNotVerifiedDesc") || "Please verify your email address before signing in.",
        });
        navigate({
          to: "/verify-email",
          search: {
            email: email.trim().toLowerCase(),
            verified: "",
            token_hash: "",
            type: "",
          },
        });
      } else {
        toast.error(t("auth.signInFailed") || "Sign in failed", {
          description: msg,
        });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between overflow-x-hidden bg-[#f4f8f4] dark:bg-[#0c1410] text-foreground transition-colors">
      {/* Ambient background glow matching the reference design */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[720px] h-[720px] rounded-full bg-emerald-300/25 dark:bg-emerald-900/15 blur-3xl" />
        <div className="absolute top-1/3 -left-32 w-[500px] h-[500px] rounded-full bg-lime-200/30 dark:bg-emerald-950/20 blur-3xl" />
        <div className="absolute bottom-0 -right-32 w-[550px] h-[550px] rounded-full bg-teal-200/20 dark:bg-teal-950/15 blur-3xl" />
      </div>

      {/* Top utility bar: Return link on left, Language + Theme switchers on right */}
      <header className="relative z-10 w-full px-4 sm:px-8 py-4 sm:py-6 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-emerald-800 dark:text-emerald-300 hover:text-emerald-950 dark:hover:text-emerald-100 transition-colors bg-white/70 dark:bg-card/70 backdrop-blur-sm px-3 py-1.5 rounded-full border border-emerald-900/10 dark:border-emerald-500/20 shadow-xs"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t("auth.returnPublic") || "Public Proposal Application"}</span>
        </Link>

        <div className="flex items-center gap-2">
          <LanguageSwitcher className="bg-white/80 dark:bg-card/80 border-emerald-900/10 dark:border-emerald-500/20" />
          <Button
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            className="h-9 w-9 bg-white/80 dark:bg-card/80 border-emerald-900/10 dark:border-emerald-500/20"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-emerald-800" />
            )}
          </Button>
        </div>
      </header>

      {/* Main Centered Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-6 sm:py-10">
        <div className="w-full max-w-[420px] flex flex-col items-center">
          {/* Logo container matching reference */}
          <div className="mb-4 flex flex-col items-center">
            <div className="p-3 bg-white/90 dark:bg-white rounded-2xl shadow-sm border border-emerald-100 flex items-center justify-center">
              <img
                src={FARM_STEW_LOGO_URL}
                alt="FARM STEW"
                className="h-14 sm:h-16 w-auto object-contain"
              />
            </div>
          </div>

          {/* Title and Subtitle branded to FARM STEW Tier 5 */}
          <div className="text-center mb-6">
            <h1 className="font-serif font-bold text-2xl sm:text-[1.75rem] text-[#0f3d2e] dark:text-emerald-200 tracking-tight">
              FARM STEW Tier 5
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-normal">
              {t("brand.tagline") || "Integrated Program Management & Community Impact System"}
            </p>
          </div>

          {/* Timeout Alert if session expired */}
          {timedOut && !resetMode && (
            <div className="w-full mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-800 dark:text-amber-200 text-center">
              {t("session.lockedDesc") ||
                "Session expired due to inactivity. Please sign in again."}
            </div>
          )}

          {/* Clean White Card matching screenshot */}
          <div className="w-full rounded-2xl sm:rounded-3xl bg-white dark:bg-[#121c16] p-6 sm:p-8 shadow-[0_12px_40px_-15px_rgba(15,61,46,0.12)] border border-emerald-900/5 dark:border-emerald-500/10 backdrop-blur-xs">
            <form onSubmit={onSubmit} className="space-y-4">
              {/* EMAIL FIELD */}
              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="block text-[11px] font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase"
                >
                  {t("auth.email") || "EMAIL"}
                </label>
                <div className="relative">
                  <Input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 rounded-lg border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/40 px-3.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-[#0e6341]"
                    placeholder="name@organization.org"
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* PASSWORD FIELD (or hidden in reset mode) */}
              {!resetMode ? (
                <div className="space-y-1.5">
                  <label
                    htmlFor="password"
                    className="block text-[11px] font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase"
                  >
                    {t("auth.password") || "PASSWORD"}
                  </label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={show ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-11 rounded-lg border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/40 px-3.5 pr-10 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-[#0e6341]"
                      placeholder="••••••••"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShow((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
                      aria-label={show ? "Hide password" : "Show password"}
                    >
                      {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              ) : null}

              {/* ACTION BUTTON (solid dark green matching screenshot) */}
              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-lg bg-[#0e6341] hover:bg-[#0b5034] text-white font-medium text-sm transition-all shadow-sm active:scale-[0.99] cursor-pointer"
                >
                  {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {resetMode
                    ? t("auth.sendResetLink") || "Send Reset Link"
                    : t("auth.signIn") || "Sign in to System Portal"}
                </Button>
              </div>

              {/* FOOTNOTES & LINKS */}
              <div className="pt-2 text-center space-y-1.5">
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  {t("auth.loginFootnote") ||
                    "Applicants and FARM STEW staff sign in with their registered email address."}
                </p>

                {resetMode ? (
                  <button
                    type="button"
                    onClick={() => setResetMode(false)}
                    className="text-xs font-medium text-[#0e6341] dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    {t("auth.backToSignIn") || "← Back to sign in"}
                  </button>
                ) : (
                  <div>
                    <button
                      type="button"
                      onClick={() => setResetMode(true)}
                      className="text-xs text-[#0e6341] dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {t("auth.forgotPassword") || "Forgot password?"}
                    </button>
                  </div>
                )}
              </div>
            </form>

            <div className="pt-2 text-center text-xs text-muted-foreground border-t border-border/60 mt-4 space-y-2">
              <div>
                <span>{t("auth.dontHaveAccount") || "Don't have an account?"} </span>
                <Link to="/register" className="font-bold text-primary hover:underline">
                  {t("auth.createAnAccount") || "Create an account"}
                </Link>
              </div>
              <div>
                <Link to="/" className="text-muted-foreground hover:text-foreground text-[11px]">
                  ← Back to Public Website
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Subtle footer */}
      <footer className="relative z-10 w-full py-4 text-center text-[11px] text-slate-400 dark:text-slate-500">
        FARM STEW International • Tier 5 System
      </footer>
    </div>
  );
}
