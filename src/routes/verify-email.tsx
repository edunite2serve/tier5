import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { markEmailVerified } from "@/lib/store.functions";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { FARM_STEW_LOGO_URL } from "@/lib/export-document";
import { useTranslation } from "@/lib/i18n-provider";
import { MailCheck, RefreshCw, ArrowRight, ShieldCheck, Sun, Moon, Mail } from "lucide-react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useTheme } from "@/lib/theme";

export const Route = createFileRoute("/verify-email")({
  validateSearch: (search: Record<string, unknown>) => ({
    email: (search["email"] as string) || "",
    verified: (search["verified"] as string) || "",
  }),
  head: () => ({
    meta: [
      { title: "Verify Your Email — FARM STEW Tier 5" },
      {
        name: "description",
        content:
          "Verify your email address to unlock annual program proposal submissions in FARM STEW Tier 5.",
      },
    ],
  }),
  component: VerifyEmailPage,
});

function VerifyEmailPage() {
  const { t } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const { updateUserSession } = useAuth();
  const search = Route.useSearch();
  const navigate = useNavigate();

  const [email, setEmail] = useState(search.email || "");
  const [resending, setResending] = useState(false);
  const [activating, setActivating] = useState(false);
  const [autoRedirecting, setAutoRedirecting] = useState(false);

  const markVerified = useServerFn(markEmailVerified);

  // If Cloud Auth redirected back here with a verified token (email link click),
  // the session is now established and email_confirmed_at is set.
  const justVerified = search.verified === "1";

  const handleConfirmVerified = async (targetEmail?: string) => {
    const e = (targetEmail || email).trim().toLowerCase();
    if (e) {
      try {
        const verified = await markVerified({ data: { email: e } });
        updateUserSession({
          id: verified.id,
          name: verified.name,
          email: verified.email,
          role: verified.role,
          country: verified.country,
          organization: verified.organization,
          emailVerified: true,
        });
      } catch {
        // App user record may not exist yet — that's OK
      }
    }
    toast.success(
      t("auth.emailVerifiedSuccess") || "Email verified successfully! You can now sign in.",
    );
    navigate({ to: "/login", search: { email: e || undefined } });
  };

  // Detect email link confirmation either via search query or hash fragment
  useEffect(() => {
    // 1. Check if Supabase session is established from link click
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user?.email) {
        if (!email) setEmail(data.user.email);
        if (data.user.email_confirmed_at && !autoRedirecting) {
          setAutoRedirecting(true);
          void handleConfirmVerified(data.user.email);
        }
      }
    });

    // 2. Check search param ?verified=1
    if (justVerified && !autoRedirecting) {
      setAutoRedirecting(true);
      void handleConfirmVerified();
    }

    // 3. Listen for auth state change (e.g. token hash parsed)
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === "SIGNED_IN" || event === "USER_UPDATED") && session?.user?.email) {
        if (!autoRedirecting) {
          setAutoRedirecting(true);
          void handleConfirmVerified(session.user.email);
        }
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [justVerified, autoRedirecting]);

  const handleDirectActivate = async () => {
    const targetEmail = email.trim().toLowerCase();
    if (!targetEmail) {
      toast.error("Please enter your registered email address.");
      return;
    }
    setActivating(true);
    try {
      await markVerified({ data: { email: targetEmail } });
      toast.success(
        t("auth.emailVerifiedSuccess") || "Account activated successfully! You can now sign in.",
      );
      navigate({ to: "/login", search: { email: targetEmail } });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to activate account.");
    } finally {
      setActivating(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim()) {
      toast.error("Please provide your registered email address.");
      return;
    }
    setResending(true);
    try {
      // Resend the confirmation link through the browser client — Cloud's SMTP
      // delivers the verification email with a clickable link.
      const redirectUrl =
        typeof window !== "undefined"
          ? `${window.location.origin}/verify-email?verified=1&email=${encodeURIComponent(
              email.trim().toLowerCase(),
            )}`
          : `/verify-email?verified=1&email=${encodeURIComponent(email.trim().toLowerCase())}`;
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim().toLowerCase(),
        options: { emailRedirectTo: redirectUrl },
      });

      if (error) {
        throw new Error("We could not resend the verification email. Please try again shortly.");
      }

      toast.success(
        t("auth.verificationResent") || "A new verification link has been sent to your email!",
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to resend verification email.");
    } finally {
      setResending(false);
    }
  };

  const openMail = () => {
    if (typeof window === "undefined") return;
    window.open("https://mail.google.com", "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-between py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto w-full flex justify-between items-center mb-6">
        <Link to="/" className="flex items-center gap-2">
          <img
            src={FARM_STEW_LOGO_URL}
            alt="FARM STEW"
            className="h-9 sm:h-11 w-auto object-contain"
          />
          <div className="hidden sm:block">
            <span className="font-display font-black text-primary tracking-tight uppercase text-sm block">
              FARM STEW
            </span>
            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
              Tier 5
            </span>
          </div>
        </Link>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <Button variant="ghost" size="icon" onClick={toggleTheme} className="h-9 w-9">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      <div className="max-w-md mx-auto w-full my-auto">
        <Card className="border border-border/80 shadow-2xl backdrop-blur bg-card/95">
          <CardHeader className="space-y-2 text-center pb-4">
            <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-primary/10 text-primary mx-auto mb-1">
              <MailCheck className="h-8 w-8" />
            </div>
            <CardTitle className="text-2xl font-black font-display tracking-tight text-foreground">
              {t("auth.verifyEmailTitle") || "Verify Your Email"}
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              {t("auth.verifyEmailDesc") ||
                "We sent a verification link to your email address. Click the link in your inbox to verify your account, then sign in."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {justVerified ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-center">
                  <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                    {t("auth.emailVerifiedSuccess") ||
                      "Email verified successfully! You can now sign in."}
                  </p>
                </div>
                <Button
                  onClick={() => void handleConfirmVerified()}
                  className="w-full font-bold gap-2 py-5 text-sm"
                >
                  {t("auth.verifyAndProceed") || "I've Verified My Email — Sign In"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="vEmail" className="text-xs font-semibold text-foreground">
                    {t("auth.emailAddress") || "Email Address"}
                  </Label>
                  <Input
                    id="vEmail"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="applicant@organisation.org"
                    required
                  />
                </div>

                <div className="rounded-xl border border-border bg-muted/40 px-4 py-3 flex items-start gap-3">
                  <Mail className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {t("auth.checkInbox") ||
                      "Check your inbox and click the verification link, or click below to activate your account immediately and sign in."}
                  </p>
                </div>

                <Button
                  onClick={handleDirectActivate}
                  disabled={activating}
                  className="w-full font-bold gap-2 py-5 text-sm"
                >
                  {activating ? "Activating Account..." : t("auth.activateAccount") || "Activate Account & Sign In"}
                  <ArrowRight className="h-4 w-4" />
                </Button>

                <Button onClick={openMail} variant="outline" className="w-full gap-2 py-3 text-xs text-muted-foreground hover:text-foreground">
                  {t("auth.openEmailApp") || "Open Email App"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>

                <div className="border-t border-border pt-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>{t("auth.didntReceive") || "Didn't receive the email?"}</span>
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resending}
                    className="font-bold text-primary hover:underline inline-flex items-center gap-1"
                  >
                    <RefreshCw className={`h-3 w-3 ${resending ? "animate-spin" : ""}`} />
                    {t("auth.resendCode") || "Resend Verification Link"}
                  </button>
                </div>
              </div>
            )}

            <div className="pt-2 text-center text-xs text-muted-foreground">
              <Link to="/login" className="font-bold text-primary hover:underline">
                {t("auth.alreadyVerified") || "Already verified? Sign in to continue."}
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="text-center text-xs text-muted-foreground max-w-md mx-auto pt-6">
        <p>© {new Date().getFullYear()} FARM STEW International. All rights reserved.</p>
      </div>
    </div>
  );
}
