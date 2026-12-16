/**
 * Transactional email delivery — server only.
 *
 * Cloud's built-in auth mailer accepts a send request (it stamps
 * `confirmation_sent_at`) but does not deliver to arbitrary external inboxes,
 * which is why applicants never received their activation links. This module
 * sends the message through a real email provider instead.
 *
 * Configure with secrets (read at call time, never at module scope):
 *   EMAIL_API_KEY   — provider API key (required to enable delivery)
 *   EMAIL_FROM      — e.g. "FARM STEW Tier 5 <noreply@yourdomain.org>"
 *   EMAIL_PROVIDER  — optional: resend | sendgrid | brevo | mailgun | postmark
 *   EMAIL_DOMAIN    — optional: Mailgun sending domain
 *
 * The provider is auto-detected from the key prefix when EMAIL_PROVIDER is not
 * set, so any of the supported services works without extra configuration.
 */

export type EmailProvider =
  | "resend"
  | "sendgrid"
  | "brevo"
  | "mailgun"
  | "postmark"
  | "zeptomail"
  | "elasticemail"
  | "mailersend"
  | "smtp2go";

export interface EmailStatus {
  configured: boolean;
  provider: EmailProvider | null;
  from: string;
  /** Whether a provider key exists in the environment at all. */
  keyPresent?: boolean;
  reason?: string;
}

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
}

export interface SendEmailResult {
  ok: boolean;
  id?: string;
  error?: string;
}

const DEFAULT_FROM = "FARM STEW Tier 5 <noreply@fsvlc.org>";

function apiKey(): string | undefined {
  const key = process.env["EMAIL_API_KEY"];
  return key && key.trim().length > 0 ? key.trim() : undefined;
}

function fromAddress(): string {
  const raw = process.env["EMAIL_FROM"];
  return raw && raw.trim().length > 0 ? raw.trim() : DEFAULT_FROM;
}

function detectProvider(key: string): EmailProvider | null {
  const explicit = (process.env["EMAIL_PROVIDER"] ?? "").toLowerCase().trim();
  const known: EmailProvider[] = [
    "resend",
    "sendgrid",
    "brevo",
    "mailgun",
    "postmark",
    "zeptomail",
    "elasticemail",
    "mailersend",
    "smtp2go",
  ];
  if (known.includes(explicit as EmailProvider)) return explicit as EmailProvider;

  if (key.startsWith("re_")) return "resend";
  if (key.startsWith("SG.")) return "sendgrid";
  if (key.startsWith("xkeysib-")) return "brevo";
  if (key.startsWith("key-")) return "mailgun";
  if (key.startsWith("Zoho-")) return "zeptomail";
  if (key.startsWith("mlsn.")) return "mailersend";
  if (key.startsWith("api-")) return "smtp2go";
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key))
    return "postmark";
  return null;
}

interface KeyCheck {
  provider: EmailProvider | null;
  error?: string;
}

let probeCache: { key: string; provider: EmailProvider | null; error?: string; at: number } | null =
  null;

const PROBE_ORDER: EmailProvider[] = ["resend", "sendgrid", "brevo", "mailgun", "postmark"];

/**
 * One harmless read-only call per provider. Returns the provider's own error
 * message so the admin panel can explain exactly why a key was rejected.
 */
async function probeOne(
  provider: EmailProvider,
  key: string,
): Promise<{ ok: boolean; error?: string }> {
  const targets: Record<string, { url: string; headers: Record<string, string> }> = {
    resend: { url: "https://api.resend.com/domains", headers: { Authorization: `Bearer ${key}` } },
    sendgrid: {
      url: "https://api.sendgrid.com/v3/scopes",
      headers: { Authorization: `Bearer ${key}` },
    },
    brevo: {
      url: "https://api.brevo.com/v3/account",
      headers: { "api-key": key, Accept: "application/json" },
    },
    mailgun: {
      url: "https://api.mailgun.net/v3/domains",
      headers: { Authorization: `Basic ${btoa(`api:${key}`)}` },
    },
    postmark: {
      url: "https://api.postmarkapp.com/server",
      headers: { "X-Postmark-Server-Token": key, Accept: "application/json" },
    },
  };
  const target = targets[provider];
  if (!target) return { ok: false, error: "Unsupported email provider." };
  try {
    const res = await fetch(target.url, { headers: target.headers });
    if (res.ok) return { ok: true };
    const text = await res.text().catch(() => "");
    let msg = text.slice(0, 200);
    try {
      const json = JSON.parse(text) as Record<string, unknown>;
      msg = (json["message"] as string) ?? (json["error"] as string) ?? msg;
    } catch {
      /* not JSON */
    }
    return { ok: false, error: msg || `HTTP ${res.status}` };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Network error." };
  }
}

/**
 * A key is only trusted once a provider has actually accepted it. A recognised
 * prefix is not proof of a working key — an expired or revoked key still starts
 * with `re_`, and treating it as configured made every send fail silently.
 */
async function validateKey(key: string): Promise<KeyCheck> {
  const now = Date.now();
  if (probeCache && probeCache.key === key && now - probeCache.at < 5 * 60 * 1000) {
    return {
      provider: probeCache.provider,
      ...(probeCache.error ? { error: probeCache.error } : {}),
    };
  }
  const hinted = detectProvider(key);
  const order: EmailProvider[] = hinted ? [hinted] : [];
  for (const p of PROBE_ORDER) if (!order.includes(p)) order.push(p);

  let hintError: string | undefined;
  for (const provider of order) {
    const res = await probeOne(provider, key);
    if (res.ok) {
      probeCache = { key, provider, at: now };
      return { provider };
    }
    if (provider === hinted) hintError = res.error;
  }
  const error = hintError ?? "The key was rejected by every supported email service.";
  probeCache = { key, provider: null, error, at: now };
  return { provider: null, error };
}

async function resolveProvider(key: string): Promise<EmailProvider | null> {
  const check = await validateKey(key);
  return check.provider;
}

/** Splits `"Name <email@x.org>"` into its parts. */
function parseFrom(from: string): { name: string; email: string } {
  const match = from.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  if (match) {
    return { name: (match[1] ?? "").replace(/^"|"$/g, "") || "FARM STEW", email: match[2] ?? from };
  }
  return { name: "FARM STEW", email: from.trim() };
}

/** Reports whether outbound email is configured. Never exposes the key. */
export async function getEmailStatus(): Promise<EmailStatus> {
  const key = apiKey();
  const from = fromAddress();
  if (!key) {
    return {
      configured: false,
      provider: null,
      from,
      keyPresent: false,
      reason:
        "No email provider key is configured. Verification links are delivered by the managed authentication service instead.",
    };
  }
  const check = await validateKey(key);
  if (!check.provider) {
    return {
      configured: false,
      provider: null,
      from,
      keyPresent: true,
      reason: `The configured email provider key was rejected: ${
        check.error ?? "unknown error"
      }. Verification links are delivered by the managed authentication service instead.`,
    };
  }
  return { configured: true, provider: check.provider, from, keyPresent: true };
}

async function readError(res: Response): Promise<string> {
  const text = await res.text().catch(() => "");
  if (!text) return `Email provider returned ${res.status}.`;
  try {
    const json = JSON.parse(text) as Record<string, unknown>;
    const msg =
      (json["message"] as string | undefined) ??
      (json["error"] as string | undefined) ??
      (json["errors"] as { message?: string }[] | undefined)?.[0]?.message ??
      undefined;
    if (msg) return msg;
  } catch {
    /* not JSON */
  }
  return text.slice(0, 300);
}

/**
 * Sends one HTML email through the configured provider.
 * Returns a typed result instead of throwing so callers can fall back.
 */
export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const status = await getEmailStatus();
  if (!status.configured || !status.provider) {
    return { ok: false, error: status.reason ?? "Email delivery is not configured." };
  }

  const key = apiKey()!;
  const provider = status.provider;
  const from = parseFrom(status.from);

  try {
    let res: Response;

    if (provider === "resend") {
      res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: status.from,
          to: [input.to],
          subject: input.subject,
          html: input.html,
        }),
      });
    } else if (provider === "sendgrid") {
      res = await fetch("https://api.sendgrid.com/v3/mail/send", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: input.to }] }],
          from: { email: from.email, name: from.name },
          subject: input.subject,
          content: [{ type: "text/html", value: input.html }],
        }),
      });
    } else if (provider === "brevo") {
      res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "api-key": key, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          sender: { email: from.email, name: from.name },
          to: [{ email: input.to }],
          subject: input.subject,
          htmlContent: input.html,
        }),
      });
    } else if (provider === "mailgun") {
      const domain =
        process.env["EMAIL_DOMAIN"]?.trim() || from.email.split("@")[1] || "mailgun.org";
      const form = new URLSearchParams();
      form.set("from", status.from);
      form.set("to", input.to);
      form.set("subject", input.subject);
      form.set("html", input.html);
      res = await fetch(`https://api.mailgun.net/v3/${domain}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${btoa(`api:${key}`)}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form.toString(),
      });
    } else if (provider === "zeptomail") {
      res = await fetch("https://api.zeptomail.com/v1.1/email", {
        method: "POST",
        headers: { Authorization: key, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: { address: from.email, name: from.name },
          to: [{ email_address: { address: input.to } }],
          subject: input.subject,
          htmlbody: input.html,
        }),
      });
    } else if (provider === "elasticemail") {
      res = await fetch("https://api.elasticemail.com/v4/emails/transactional", {
        method: "POST",
        headers: { "X-ElasticEmail-ApiKey": key, "Content-Type": "application/json" },
        body: JSON.stringify({
          Recipients: [{ Email: input.to }],
          Content: {
            From: from.email,
            FromName: from.name,
            Subject: input.subject,
            Body: [{ ContentType: "HTML", Content: input.html }],
          },
        }),
      });
    } else if (provider === "mailersend") {
      res = await fetch("https://api.mailersend.com/v1/email", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: { email: from.email, name: from.name },
          to: [{ email: input.to }],
          subject: input.subject,
          html: input.html,
        }),
      });
    } else if (provider === "smtp2go") {
      res = await fetch("https://api.smtp2go.com/v3/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: key,
          sender: status.from,
          to: [input.to],
          subject: input.subject,
          html_body: input.html,
        }),
      });
    } else {
      res = await fetch("https://api.postmarkapp.com/email", {
        method: "POST",
        headers: {
          "X-Postmark-Server-Token": key,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          From: status.from,
          To: input.to,
          Subject: input.subject,
          HtmlBody: input.html,
        }),
      });
    }

    if (!res.ok) {
      return { ok: false, error: await readError(res) };
    }

    let id: string | undefined;
    try {
      const json = (await res.json()) as Record<string, unknown>;
      id =
        (json["id"] as string | undefined) ??
        (json["messageId"] as string | undefined) ??
        (json["MessageID"] as string | undefined);
    } catch {
      /* some providers return an empty body */
    }
    return { ok: true, ...(id ? { id } : {}) };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to reach the email provider.",
    };
  }
}

/** Branded FARM STEW Tier 5 HTML wrapper. */
export function brandedEmailWrapper(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:Raleway,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8fafc;padding:24px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.08);">
        <tr>
          <td style="background-color:#14532d;padding:24px 32px;text-align:center;">
            <span style="font-size:22px;font-weight:800;color:#ffffff;letter-spacing:0.5px;">FARM STEW</span>
            <span style="font-size:12px;font-weight:600;color:#eaf5e5;letter-spacing:2px;display:block;margin-top:2px;">TIER 5</span>
          </td>
        </tr>
        <tr>
          <td style="padding:32px;">
            <h1 style="font-size:20px;font-weight:700;color:#14532d;margin:0 0 16px 0;">${title}</h1>
            ${bodyHtml}
          </td>
        </tr>
        <tr>
          <td style="background-color:#f8fafc;padding:16px 32px;text-align:center;">
            <p style="font-size:12px;color:#64748b;margin:0;">&copy; ${new Date().getFullYear()} FARM STEW International. All rights reserved.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

/** Verification email with a clickable activation link. */
export function buildVerificationEmail(
  applicantName: string,
  verificationLink: string,
): { subject: string; html: string } {
  const safeName = applicantName && applicantName.trim() ? applicantName.trim() : "Applicant";
  const body = `
    <p style="font-size:15px;color:#334155;line-height:1.6;">Hello ${safeName},</p>
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      Thank you for registering with FARM STEW Tier 5. Please verify your email address
      by clicking the button below to activate your account and access the programme
      proposal application.
    </p>
    <div style="text-align:center;margin:28px 0;">
      <a href="${verificationLink}" style="display:inline-block;background-color:#4f8a3d;color:#ffffff;font-weight:700;font-size:15px;padding:14px 36px;border-radius:8px;text-decoration:none;">
        Verify My Email
      </a>
    </div>
    <p style="font-size:13px;color:#64748b;line-height:1.5;">
      If the button above doesn't work, copy and paste this link into your browser:<br>
      <a href="${verificationLink}" style="color:#4f8a3d;word-break:break-all;">${verificationLink}</a>
    </p>
    <p style="font-size:13px;color:#64748b;line-height:1.5;">
      If you did not create an account, you can safely ignore this email.
    </p>`;
  return {
    subject: "Verify Your Email — FARM STEW Tier 5",
    html: brandedEmailWrapper("Verify Your Email Address", body),
  };
}

/** Simple delivery test email. */
export function buildTestEmail(): { subject: string; html: string } {
  const body = `
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      This is a delivery test from FARM STEW Tier 5. If you received this message,
      applicant activation links will reach inboxes correctly.
    </p>`;
  return {
    subject: "FARM STEW Tier 5 — Email Delivery Test",
    html: brandedEmailWrapper("Email delivery is working", body),
  };
}
