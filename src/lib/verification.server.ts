/**
 * Server-only helpers for applicant account creation and email verification
 * delivery.
 *
 * Delivery uses Cloud's managed authentication email service exclusively — no
 * third-party mail provider, API key or SMTP configuration is involved. Cloud
 * sends the confirmation link itself, so the message always comes from the
 * sender identity Cloud manages for this project.
 *
 * The caller always learns whether a message was actually handed to the mail
 * service, so the UI never claims success when nothing was sent.
 */

import { getRequest } from "@tanstack/react-start/server";

export type DeliveryChannel = "cloud" | "none";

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
 * Sends a verification link to an existing, unconfirmed account.
 * Never creates accounts and never confirms an address by itself.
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

  const redirectTo = `${origin}/verify-email?verified=1&email=${encodeURIComponent(email)}`;
  return cloudResend(email, redirectTo);
}

/**
 * Creates an unconfirmed Cloud Auth account and asks Cloud to deliver the
 * verification link. Re-registering an unconfirmed address refreshes its
 * password and resends the link instead of failing.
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
    const delivery = await sendVerificationFor(email, origin);
    return { created: false, alreadyVerified: false, delivery };
  }

  const { error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password: input.password,
    email_confirm: false,
    user_metadata: metadata,
  });
  if (error) throw new Error(error.message);

  const delivery = await sendVerificationFor(email, origin);
  return { created: true, alreadyVerified: false, delivery };
}
