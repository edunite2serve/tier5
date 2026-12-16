/** Server-only applicant registration and verification. */
import { createClient } from "@supabase/supabase-js";
import { getEmailStatus, sendEmail, buildVerificationEmail } from "./email.server.ts";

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

/** Never derive activation links from an incoming Host header. */
export function resolveOrigin(): string {
  const url = new URL(process.env["APP_URL"]?.trim() || "https://tier5.fsvlc.org");
  if (url.protocol !== "https:" || url.username || url.password) {
    throw new Error("Configure a trusted HTTPS application URL.");
  }
  return url.origin;
}

/** A successful verification may mint a session. Keep it off the browser and
 * out of the shared admin client. The applicant then signs in with a password.
 */
export async function verifyActivation(
  input: { email: string; code: string } | { tokenHash: string },
): Promise<{ email: string } | null> {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Cloud Auth is unavailable.");
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data, error } = await client.auth.verifyOtp(
    "code" in input
      ? { email: input.email, token: input.code, type: "email" }
      : { token_hash: input.tokenHash, type: "email" },
  );
  if (data.session) await client.auth.signOut({ scope: "local" });
  if (error || !data.user?.email_confirmed_at || !data.user.email) return null;
  return { email: data.user.email };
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
async function generateActivationLink(email: string, origin: string) {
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
    return {
      link: `${origin}/verify-email?token_hash=${encodeURIComponent(tokenHash)}&type=magiclink`,
      code: data.properties.email_otp,
    };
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

  if (!emailStatus.configured) {
    if (emailStatus.keyPresent || process.env["EMAIL_PROVIDER"]?.trim()) {
      return {
        ok: false,
        channel: "none",
        error: "Email delivery needs administrator attention. Please try again later.",
      };
    }
    return cloudResend(
      email,
      `${origin}/verify-email?verified=1&email=${encodeURIComponent(email)}`,
    );
  }

  const activation = await generateActivationLink(email, origin);
  if (!activation)
    return {
      ok: false,
      channel: "none",
      error: "Could not create a verification request. Please try again later.",
    };
  const message = buildVerificationEmail(applicantName, activation.link, activation.code);
  const sent = await sendEmail({ to: email, ...message });
  if (sent.ok) return { ok: true, channel: "provider" };
  // A second delivery attempt could invalidate the first link or mask a rejected send.
  return {
    ok: false,
    channel: "none",
    error:
      "Could not send the verification email. Please retry or contact the programme administrator.",
  };
}

function recentRequest(sentAt?: string | null): DeliveryResult | null {
  if (!sentAt) return null;
  const wait = Math.ceil((Date.parse(sentAt) + 60_000 - Date.now()) / 1000);
  if (!(wait > 0)) return null;
  return {
    ok: false,
    channel: "none",
    retryAfterSeconds: wait,
    error: `Please wait ${wait} seconds before requesting another verification email.`,
  };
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
  return recentRequest(user.confirmation_sent_at) ?? deliverActivation(email, origin, name);
}

/**
 * Creates an unconfirmed Cloud Auth account and delivers the activation link.
 * Re-registering an unconfirmed address resends the activation link without
 * changing credentials or user metadata.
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
    // Never allow an anonymous request to change another applicant's password.
    // An existing account can only receive another verification email.
    const existingName = (existing.user_metadata?.["name"] as string | undefined) ?? "Applicant";
    const delivery =
      recentRequest(existing.confirmation_sent_at) ??
      (await deliverActivation(email, origin, existingName));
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
