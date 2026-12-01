import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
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
import { MailCheck, RefreshCw, ArrowRight, ShieldCheck, Sun, Moon } from "lucide-react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useTheme } from "@/lib/theme";

export const Route = createFileRoute("/verify-email")({
  validateSearch: (search: Record<string, unknown>) => ({
    email: (search["email"] as string) || "",
  }),
  head: () => ({
    meta: [
      { title: "Verify Your Email — FARM STEW IMPACT360" },
      {
        name: "description",
        content:
          "Verify your email address to unlock annual program proposal submissions in FARM STEW IMPACT360.",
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
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  const markVerified = useServerFn(markEmailVerified);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !code.trim()) {
      toast.error(t("auth.enterVerificationCode") || "Please enter the verification code.");
      return;
    }

    setVerifying(true);
    try {
      // Verify the OTP code through Cloud Auth's browser client — this is the
      // real verification that talks to Cloud's email OTP service.
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: code.trim(),
        type: "email",
      });

      if (error) {
        throw new Error(
          "Invalid or expired verification code. Please check your email and enter the 6-digit code that was sent to you.",
        );
      }

      // Mark the app-level user as verified
      try {
        const verified = await markVerified({ data: { email: email.trim().toLowerCase() } });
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
        // App user record may not exist yet — that's OK, Cloud Auth is verified
      }

      toast.success(
        t("auth.emailVerifiedSuccess") ||
          "Email successfully verified! You may now sign in to complete your proposal.",
      );
      // Redirect to login so the applicant can sign in with their verified credentials
      navigate({ to: "/login", search: { verified: "1" } });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Verification failed.");
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim()) {
      toast.error("Please provide your registered email address.");
      return;
    }
    setResending(true);
    try {
      // Resend OTP through the browser client — Cloud's SMTP delivers the code
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim().toLowerCase(),
      });

      if (error) {
        throw new Error("We could not resend the verification code. Please try again shortly.");
      }

      toast.success(
        t("auth.verificationResent") || "A new verification code has been sent to your email!",
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to resend code.");
    } finally {
      setResending(false);
    }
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
              IMPACT360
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
                "We sent a 6-digit verification code to your email address. Enter it below to activate your account."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <form onSubmit={handleVerify} className="space-y-4">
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

              <div className="space-y-1.5">
                <Label htmlFor="vCode" className="text-xs font-semibold text-foreground">
                  {t("auth.verificationCode") || "6-Digit Verification Code"}
                </Label>
                <Input
                  id="vCode"
                  type="text"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="e.g. 582194"
                  className="font-mono text-center text-lg tracking-widest"
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={verifying}
                className="w-full font-bold gap-2 py-5 text-sm"
              >
                {verifying ? "Verifying..." : t("auth.verifyAndProceed") || "Verify & Continue"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="border-t border-border pt-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>{t("auth.didntReceive") || "Didn't receive the email?"}</span>
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="font-bold text-primary hover:underline inline-flex items-center gap-1"
              >
                <RefreshCw className={`h-3 w-3 ${resending ? "animate-spin" : ""}`} />
                {t("auth.resendCode") || "Resend Code"}
              </button>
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
