/**
 * Server-only helpers for applicant account creation and email verification
 * delivery.
 *
 * Delivery strategy (first that works wins):
 *   1. A real email provider (EMAIL_API_KEY) — the activation link is generated
 *      with Cloud's Admin API and emailed by us, so it always reaches the
 *      applicant's inbox and always points at our own domain.
 *   2. Cloud's built-in auth mailer — used only as a fallback, because it
 *      accepts the request but does not deliver to arbitrary external inboxes.
 *
 * The caller always learns which channel actually sent the message, so the UI
 * never claims success when nothing was delivered.
 */

import { getRequest } from "@tanstack/react-start/server";
import { getEmailStatus, sendEmail, buildVerificationEmail } from "./email.server";

export type DeliveryChannel = "provider" | "cloud" | "none";

export interface DeliveryResult {
  ok: boolean;
  channel: DeliveryChannel;
  error?: string | undefined;
  alreadyVerified?: boolean | undefined;
  notFound?: boolean | undefined;
  /** Seconds the caller must wait before a retry can succeed (Cloud throttle). */
  retryAfterSeconds?: number | undefined;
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

/**
 * Cloud Auth throttles repeat confirmation sends per address. Turn its raw
 * message into a friendly one plus the number of seconds to wait.
 */
function normaliseCloudError(message: string): DeliveryResult {
  const waitMatch = message.match(/after (\d+) seconds/i);
  if (waitMatch) {
    const seconds = Number(waitMatch[1]);
    return {
      ok: false,
      channel: "none",
      retryAfterSeconds: seconds,
      error: `A verification email was sent moments ago. Please wait ${seconds} seconds before requesting another one, and check your inbox and spam folder.`,
    };
  }
  return { ok: false, channel: "none", error: message };
}

/**
 * Builds an activation link on our own domain using Cloud's Admin API.
 * Returns null when Cloud cannot mint a token for this address.
 */
async function generateActivationLink(email: string, origin: string): Promise<string | null> {
  try {
    const supabaseAdmin = await adminClient();
    const redirectTo = `${origin}/verify-email?verified=1&email=${encodeURIComponent(email)}`;
    // "magiclink" is the only link type that confirms an unconfirmed address
    // without needing the account password ("signup" would require it here).
    const { data, error } = await supabaseAdmin.auth.admin.generateLink({
      type: "magiclink",
      email,
      options: { redirectTo },
    });
    if (error) return null;
    const tokenHash = data?.properties?.hashed_token;
    if (!tokenHash) return null;
    return `${origin}/verify-email?token_hash=${encodeURIComponent(tokenHash)}&type=magiclink&email=${encodeURIComponent(email)}`;
  } catch {
    return null;
  }
}

async function cloudResend(email: string, redirectTo: string): Promise<DeliveryResult> {
  try {
    const supabaseAdmin = await adminClient();
    const { error } = await supabaseAdmin.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: redirectTo },
    });
    if (error) return normaliseCloudError(error.message);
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
 * Delivers an activation link for an existing, unconfirmed account.
 * Never creates accounts and never confirms an address by itself.
 */
async function deliverActivation(
  email: string,
  origin: string,
  applicantName: string,
): Promise<DeliveryResult> {
  const emailStatus = await getEmailStatus();

  if (emailStatus.configured) {
    const link = await generateActivationLink(email, origin);
    if (link) {
      const { subject, html } = buildVerificationEmail(applicantName, link);
      const sent = await sendEmail({ to: email, subject, html });
      if (sent.ok) return { ok: true, channel: "provider" };
      // Provider rejected the message — fall back to Cloud so the applicant
      // still has a chance of receiving a link.
      const fallback = await cloudResend(
        email,
        `${origin}/verify-email?verified=1&email=${encodeURIComponent(email)}`,
      );
      if (fallback.ok) return fallback;
      return {
        ok: false,
        channel: "none",
        error: `The email provider rejected the message: ${sent.error ?? "unknown error"}.`,
      };
    }
  }

  const cloud = await cloudResend(
    email,
    `${origin}/verify-email?verified=1&email=${encodeURIComponent(email)}`,
  );
  if (cloud.ok) return cloud;
  if (!emailStatus.configured) {
    return {
      ok: false,
      channel: "none",
      error:
        "Activation emails are not being delivered because no email provider is configured. Please contact the programme administrator.",
    };
  }
  return cloud;
}

/**
 * Sends a verification link to an existing, unconfirmed account.
 */
export async function sendVerificationFor(
  emailRaw: string,
  origin: string,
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

  const name = (user.user_metadata?.["name"] as string | undefined) ?? "Applicant";
  return deliverActivation(email, origin, name);
}

/**
 * Creates an unconfirmed Cloud Auth account and delivers the activation link.
 * Re-registering an unconfirmed address refreshes its password and resends the
 * link instead of failing.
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
    const delivery = await deliverActivation(email, origin, metadata.name);
    return { created: false, alreadyVerified: false, delivery };
  }

  const { error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password: input.password,
    email_confirm: false,
    user_metadata: metadata,
  });
  if (error) throw new Error(error.message);

  const delivery = await deliverActivation(email, origin, metadata.name);
  return { created: true, alreadyVerified: false, delivery };
}
