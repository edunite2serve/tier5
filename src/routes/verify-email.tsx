import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { markEmailVerified } from "@/lib/store.functions";
import { checkEmailStatus, type EmailStatusResult } from "@/lib/auth-status.functions";
import { sendVerificationLink } from "@/lib/verification.functions";
import { getEmailConfig } from "@/lib/email.functions";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { FARM_STEW_LOGO_URL } from "@/lib/export-document";
import { useTranslation } from "@/lib/i18n-provider";
import {
  MailCheck,
  RefreshCw,
  ArrowRight,
  Sun,
  Moon,
  Mail,
  AlertTriangle,
  CheckCircle2,
  Clock,
  HelpCircle,
} from "lucide-react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useTheme } from "@/lib/theme";

export const Route = createFileRoute("/verify-email")({
  validateSearch: (search: Record<string, unknown>) => ({
    email: (search["email"] as string) || "",
    verified: (search["verified"] as string) || "",
    token_hash: (search["token_hash"] as string) || "",
    type: (search["type"] as string) || "",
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
  const [autoRedirecting, setAutoRedirecting] = useState(false);
  const [emailStatus, setEmailStatus] = useState<EmailStatusResult | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [hashError, setHashError] = useState<string | null>(null);

  const markVerified = useServerFn(markEmailVerified);
  const checkStatus = useServerFn(checkEmailStatus);
  const resendLink = useServerFn(sendVerificationLink);
  const emailConfigFn = useServerFn(getEmailConfig);
  const [deliveryReady, setDeliveryReady] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    emailConfigFn()
      .then((s) => {
        if (!cancelled) setDeliveryReady(s.configured);
      })
      .catch(() => {
        if (!cancelled) setDeliveryReady(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // If Cloud Auth redirected back here with a verified token (email link click),
  // the session is now established and email_confirmed_at is set.
  const justVerified = search.verified === "1";

  // Our own branded verification link carries a token hash that is exchanged
  // here, on our own domain — no dependency on Cloud's redirect allow-list.
  const tokenHash = search.token_hash;
  const otpType = search.type || "signup";
  const [verifyingToken, setVerifyingToken] = useState(!!tokenHash);
  const [cooldown, setCooldown] = useState(0);

  // Countdown for the Cloud "please wait N seconds" throttle on resend.
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => setCooldown((c) => (c <= 1 ? 0 : c - 1)), 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  const handleConfirmVerified = async (targetEmail?: string) => {
    const e = (targetEmail || email).trim().toLowerCase();
    if (!e) {
      toast.error("Please enter your registered email address.");
      return;
    }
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
    } catch (err) {
      setAutoRedirecting(false);
      toast.error(
        err instanceof Error
          ? err.message
          : "This email address has not been verified yet. Open the verification link sent to your inbox.",
      );
      return;
    }
    toast.success(
      t("auth.emailVerifiedSuccess") || "Email verified successfully! You can now sign in.",
    );
    navigate({ to: "/login", search: { email: e } });
  };

  // Exchange our own branded verification token (token_hash) for a session.
  // This runs entirely on our domain, so it does not depend on Cloud's
  // redirect allow-list configuration.
  useEffect(() => {
    if (!tokenHash) return;
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase.auth.verifyOtp({
          type: otpType as "signup" | "recovery" | "email_change" | "magiclink" | "invite",
          token_hash: tokenHash,
        });
        if (cancelled) return;
        if (error) {
          setHashError(error.message);
          setVerifyingToken(false);
          return;
        }
        const confirmedEmail = data.user?.email ?? email;
        if (confirmedEmail) setEmail(confirmedEmail);
        setVerifyingToken(false);
        await handleConfirmVerified(confirmedEmail);
      } catch (err) {
        if (!cancelled) {
          setHashError(err instanceof Error ? err.message : "Verification failed.");
          setVerifyingToken(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tokenHash, otpType]);

  // Detect email link confirmation via search query, hash fragment, or session
  useEffect(() => {
    // Check URL hash for Supabase auth redirect errors
    if (typeof window !== "undefined" && window.location.hash) {
      try {
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const errDesc = hashParams.get("error_description");
        if (errDesc) {
          setHashError(decodeURIComponent(errDesc.replace(/\+/g, " ")));
        }
      } catch {
        /* ignore */
      }
    }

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

  // Check Cloud Auth status for the current email (confirm state, typo check)
  useEffect(() => {
    const target = email.trim().toLowerCase();
    if (!target || !target.includes("@")) {
      setEmailStatus(null);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      setCheckingStatus(true);
      try {
        const res = await checkStatus({ data: { email: target } });
        if (!cancelled) setEmailStatus(res);
      } catch {
        if (!cancelled) setEmailStatus(null);
      } finally {
        if (!cancelled) setCheckingStatus(false);
      }
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [email]);

  const handleResend = async () => {
    const targetEmail = email.trim().toLowerCase();
    if (!targetEmail) {
      toast.error("Please provide your registered email address.");
      return;
    }
    if (cooldown > 0) return;
    setResending(true);
    setHashError(null);
    try {
      const result = await resendLink({ data: { email: targetEmail } });
      if (!result.ok) {
        if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
          setCooldown(result.retryAfterSeconds);
        }
        throw new Error(result.error || "Failed to resend verification email.");
      }

      toast.success(
        t("auth.verificationResent") || "A new verification link has been sent to your email!",
      );
      setDeliveryReady(true);
      // Cloud throttles repeat sends per address; hold the button briefly.
      setCooldown(60);
      // Refresh status after resending
      try {
        const res = await checkStatus({ data: { email: targetEmail } });
        setEmailStatus(res);
      } catch {
        /* ignore */
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to resend verification email.";
      toast.error(msg, { duration: 9000 });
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
            {deliveryReady === false && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
                <p className="font-bold">Activation emails cannot be delivered yet</p>
                <p className="mt-1 leading-relaxed">
                  This system has no email provider configured, so the verification link will not
                  arrive in your inbox. Ask the programme administrator to activate your account, or
                  to configure email delivery.
                </p>
              </div>
            )}
            {hashError && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-red-700 dark:text-red-300">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>Verification Link Notice</span>
                </div>
                <p className="text-red-600 dark:text-red-400 leading-relaxed">{hashError}</p>
                <p className="text-[11px] text-muted-foreground pt-1">
                  Click "Resend Verification Link" below to receive a fresh link.
                </p>
              </div>
            )}

            {verifyingToken ? (
              <div className="rounded-xl border border-border bg-muted/40 px-4 py-6 text-center space-y-2">
                <RefreshCw className="h-5 w-5 animate-spin text-primary mx-auto" />
                <p className="text-sm font-semibold text-foreground">
                  Verifying your email address…
                </p>
                <p className="text-xs text-muted-foreground">
                  Please wait while we confirm your verification link.
                </p>
              </div>
            ) : justVerified ? (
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

                {emailStatus?.typoWarning && (
                  <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center gap-2 font-bold text-amber-800 dark:text-amber-200">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                      <span>Possible Email Typo Detected</span>
                    </div>
                    <p className="text-amber-800 dark:text-amber-300 leading-relaxed">
                      {emailStatus.typoWarning}
                    </p>
                    <div className="pt-1">
                      <Link
                        to="/register"
                        className="font-bold underline text-amber-900 dark:text-amber-100 hover:text-foreground"
                      >
                        Register with correct email address →
                      </Link>
                    </div>
                  </div>
                )}

                {emailStatus?.emailConfirmed && (
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 space-y-2 text-xs">
                    <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-200">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>Email Already Verified!</span>
                    </div>
                    <p className="text-emerald-700 dark:text-emerald-300">
                      Your email address is already confirmed in Cloud Auth. You can proceed
                      directly to sign in.
                    </p>
                    <Button
                      onClick={() => navigate({ to: "/login", search: { email } })}
                      className="w-full text-xs font-bold py-2.5 gap-1.5"
                    >
                      Proceed to Sign In
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}

                {emailStatus?.exists && !emailStatus?.emailConfirmed && (
                  <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-3 space-y-1 text-xs text-blue-900 dark:text-blue-200">
                    <div className="flex items-center gap-1.5 font-bold">
                      <Clock className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                      <span>Awaiting Confirmation Click</span>
                    </div>
                    <p className="text-[11px] leading-relaxed opacity-90">
                      Verification link was sent
                      {emailStatus.confirmationSentAt
                        ? ` on ${new Date(emailStatus.confirmationSentAt).toLocaleTimeString()}`
                        : ""}
                      . Please check your inbox and spam folder.
                    </p>
                  </div>
                )}

                <div className="rounded-xl border border-border bg-muted/40 px-4 py-3 flex items-start gap-3">
                  <Mail className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {t("auth.checkInbox") ||
                      "Check your inbox (and spam/junk folder) and click the verification link to activate your account."}
                  </p>
                </div>

                <Button
                  onClick={openMail}
                  variant="outline"
                  className="w-full gap-2 py-3 text-xs text-muted-foreground hover:text-foreground"
                >
                  {t("auth.openEmailApp") || "Open Email App"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>

                <div className="border-t border-border pt-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>{t("auth.didntReceive") || "Didn't receive the email?"}</span>
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resending || cooldown > 0}
                    className="font-bold text-primary hover:underline inline-flex items-center gap-1 disabled:opacity-50 disabled:no-underline"
                  >
                    <RefreshCw className={`h-3 w-3 ${resending ? "animate-spin" : ""}`} />
                    {resending
                      ? "Sending..."
                      : cooldown > 0
                        ? `Resend available in ${cooldown}s`
                        : t("auth.resendCode") || "Resend Verification Link"}
                  </button>
                </div>

                {/* Helpful troubleshooting tips */}
                <div className="rounded-lg bg-muted/30 p-2.5 text-[11px] text-muted-foreground space-y-1">
                  <div className="flex items-center gap-1 font-semibold text-foreground">
                    <HelpCircle className="h-3 w-3" />
                    <span>Troubleshooting Email Delivery:</span>
                  </div>
                  <ul className="list-disc pl-4 space-y-0.5">
                    <li>
                      Check your <strong>Spam / Junk</strong> folder.
                    </li>
                    <li>Verify there are no typos in the email address (e.g. @farmstew.org).</li>
                    <li>Built-in email delivery can take 1–3 minutes to arrive.</li>
                  </ul>
                </div>
              </div>
            )}

            <div className="pt-2 text-center text-xs text-muted-foreground flex items-center justify-between gap-2">
              <Link
                to="/register"
                className="text-muted-foreground hover:text-foreground underline"
              >
                ← Register with another email
              </Link>
              <Link to="/login" className="font-bold text-primary hover:underline">
                {t("auth.alreadyVerified") || "Sign in to continue"}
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
