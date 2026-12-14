/**
 * Server-only helpers for applicant account creation and email verification
 * delivery.
 *
 * Delivery strategy:
 *   - At registration we hold the plaintext password, so we can ask Cloud Auth
 *     for a real confirmation link (`admin.generateLink`) and deliver it
 *     ourselves through Resend with FARM STEW branding.
 *   - When no password is available (a plain "resend"), or when Resend is
 *     unavailable or rejects the message, we ask Cloud Auth to send its own
 *     confirmation email (`auth.resend`).
 *
 * The caller always learns which channel actually delivered the message, so the
 * UI never claims success when nothing was sent.
 */

import { getRequest } from "@tanstack/react-start/server";
import { sendEmail, buildVerificationEmail, isResendUsable } from "./email.server";

export type DeliveryChannel = "resend" | "cloud" | "none";

export interface DeliveryResult {
  ok: boolean;
  channel: DeliveryChannel;
  error?: string | undefined;
  alreadyVerified?: boolean | undefined;
  notFound?: boolean | undefined;
}

export interface CreateAccountInput {
  email: string;
  password: string;
  name: string;
  country: string;
  organization: string;
}

export interface CreateAccountResult {
  created: boolean;
  alreadyVerified: boolean;
  delivery: DeliveryResult;
}

/** Resolves the public origin of the current request, with a safe fallback. */
export function resolveOrigin(): string {
  try {
    const request = getRequest();
    const url = new URL(request.url);
    if (url.origin && url.origin !== "null") return url.origin;
  } catch {
    /* not in a request context */
  }
  return process.env["APP_URL"] || "https://tier5.fsvlc.org";
}

async function adminClient() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

async function findUserByEmail(email: string) {
  const supabaseAdmin = await adminClient();
  const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (error) throw new Error("Could not look up the account. Please try again.");
  return data?.users?.find((u) => u.email?.toLowerCase() === email) ?? null;
}

async function cloudResend(email: string, redirectTo: string): Promise<DeliveryResult> {
  try {
    const supabaseAdmin = await adminClient();
    const { error } = await supabaseAdmin.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: redirectTo },
    });
    if (error) return { ok: false, channel: "none", error: error.message };
    return { ok: true, channel: "cloud" };
  } catch (err) {
    return {
      ok: false,
      channel: "none",
      error: err instanceof Error ? err.message : "Cloud email delivery failed.",
    };
  }
}

/**
 * Sends a verification link to an existing, unconfirmed account.
 * Never creates accounts and never confirms an address by itself.
 */
export async function sendVerificationFor(
  emailRaw: string,
  origin: string,
  password?: string,
): Promise<DeliveryResult> {
  const email = emailRaw.trim().toLowerCase();
  if (!email.includes("@")) {
    return { ok: false, channel: "none", error: "Enter a valid email address." };
  }

  const user = await findUserByEmail(email);
  if (!user) {
    return {
      ok: false,
      channel: "none",
      notFound: true,
      error: "No account exists for this email address. Please create an account first.",
    };
  }
  if (user.email_confirmed_at) {
    return { ok: true, channel: "none", alreadyVerified: true };
  }

  const redirectTo = `${origin}/verify-email?verified=1&email=${encodeURIComponent(email)}`;

  // 1. Preferred: branded email through Resend carrying Cloud's real link.
  //    Only possible when we hold the password for this account AND the Resend
  //    key is live — otherwise we would burn Cloud's 60s send budget for nothing.
  if (password && (await isResendUsable())) {
    let actionLink: string | null = null;
    try {
      const supabaseAdmin = await adminClient();
      const { data, error } = await supabaseAdmin.auth.admin.generateLink({
        type: "signup",
        email,
        password,
        options: { redirectTo },
      });
      if (!error) actionLink = data?.properties?.action_link ?? null;
    } catch {
      /* fall through to Cloud delivery */
    }

    if (actionLink) {
      const name =
        (user.user_metadata?.["name"] as string | undefined) || email.split("@")[0] || "Applicant";
      const { subject, html } = buildVerificationEmail(name, actionLink);
      const sent = await sendEmail({ to: email, subject, html });
      if (sent.ok) return { ok: true, channel: "resend" };
      // Resend rejected the message (invalid key / unverified domain) — use Cloud.
      const fallback = await cloudResend(email, redirectTo);
      if (fallback.ok) return fallback;
      return {
        ok: false,
        channel: "none",
        error:
          [sent.error, fallback.error].filter(Boolean).join(" | ") ||
          "The verification email could not be sent.",
      };
    }
  }

  // 2. Fallback / resend path: Cloud Auth's own confirmation email.
  return cloudResend(email, redirectTo);
}

/**
 * Creates an unconfirmed Cloud Auth account (no email is sent by Cloud) and
 * then delivers a verification link. Re-registering an unconfirmed address
 * refreshes its password and resends the link instead of failing.
 */
export async function createUnverifiedAccount(
  input: CreateAccountInput,
  origin: string,
): Promise<CreateAccountResult> {
  const email = input.email.trim().toLowerCase();
  const supabaseAdmin = await adminClient();
  const metadata = {
    name: input.name.trim(),
    country: input.country,
    organization: input.organization.trim(),
  };

  const existing = await findUserByEmail(email);
  if (existing) {
    if (existing.email_confirmed_at) {
      return { created: false, alreadyVerified: true, delivery: { ok: true, channel: "none" } };
    }
    // Keep the password in sync so the applicant can sign in after verifying.
    const { error: updateErr } = await supabaseAdmin.auth.admin.updateUserById(existing.id, {
      password: input.password,
      user_metadata: metadata,
    });
    if (updateErr) throw new Error(updateErr.message);
    const delivery = await sendVerificationFor(email, origin, input.password);
    return { created: false, alreadyVerified: false, delivery };
  }

  const { error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password: input.password,
    email_confirm: false,
    user_metadata: metadata,
  });
  if (error) throw new Error(error.message);

  const delivery = await sendVerificationFor(email, origin, input.password);
  return { created: true, alreadyVerified: false, delivery };
}
