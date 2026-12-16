/**
 * Server-side delivery. A Hostinger Mail API token is scoped to its own HTTPS
 * API. Never forward an unknown key to other services to guess its issuer.
 */
export type EmailProvider =
  | "hostinger"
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
  const provider = process.env["EMAIL_PROVIDER"]?.trim().toLowerCase();
  const token = process.env["HOSTINGER_MAIL_API_TOKEN"]?.trim();
  if (provider === "hostinger" || (!provider && token)) return token;
  const key = process.env["EMAIL_API_KEY"];
  return key && key.trim().length > 0 ? key.trim() : undefined;
}

function fromAddress(): string {
  const raw = process.env["EMAIL_FROM"];
  return raw && raw.trim().length > 0 ? raw.trim() : DEFAULT_FROM;
}

function detectProvider(key: string): EmailProvider | null {
  const explicit = (process.env["EMAIL_PROVIDER"] ?? "").toLowerCase().trim();
  if (!explicit && process.env["HOSTINGER_MAIL_API_TOKEN"]?.trim()) return "hostinger";
  const known: EmailProvider[] = [
    "hostinger",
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
  if (explicit)
    return known.includes(explicit as EmailProvider) ? (explicit as EmailProvider) : null;

  if (key.startsWith("re_")) return "resend";
  if (key.startsWith("SG.")) return "sendgrid";
  if (key.startsWith("xkeysib-")) return "brevo";
  if (key.startsWith("key-")) return "mailgun";
  if (key.startsWith("Zoho-")) return "zeptomail";
  if (key.startsWith("mlsn.")) return "mailersend";
  // UUIDs, hexadecimal tokens and generic prefixes are ambiguous.
  return null;
}

/** Splits `"Name <email@x.org>"` into its parts. */
function parseFrom(from: string): { name: string; email: string } {
  const match = from.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  if (match) {
    return { name: (match[1] ?? "").replace(/^"|"$/g, "") || "FARM STEW", email: match[2] ?? from };
  }
  return { name: "FARM STEW", email: from.trim() };
}

/** Local configuration check only. The provider accepts or rejects an actual send. */
export async function getEmailStatus(): Promise<EmailStatus> {
  const key = apiKey();
  const provider = key ? detectProvider(key) : null;
  const from = fromAddress();
  if (provider) return { configured: true, provider, from, keyPresent: true };
  const explicit = !!process.env["EMAIL_PROVIDER"]?.trim();
  return {
    configured: false,
    provider: null,
    from,
    keyPresent: !!key,
    reason: key
      ? "Select a supported email provider in server settings."
      : explicit
        ? "The selected provider needs its own server credential."
        : "No external mail service is configured. Cloud Auth will handle verification requests.",
  };
}

const HOSTINGER_API = "https://api.mail.hostinger.com/api/v1";

function mailRequest(url: string, init: RequestInit): Promise<Response> {
  return fetch(url, { ...init, redirect: "error", signal: AbortSignal.timeout(10000) });
}

async function sendHostinger(
  token: string,
  from: { email: string; name: string },
  input: SendEmailInput,
): Promise<SendEmailResult> {
  const headers = { Authorization: `Bearer ${token}`, Accept: "application/json" };
  // Select by exact sender address. Never fall back to the first mailbox on the order.
  const account = await mailRequest(`${HOSTINGER_API}/me`, { method: "GET", headers });
  if (!account.ok)
    return { ok: false, error: `Hostinger mailbox lookup failed (${account.status}).` };
  const info = (await account.json()) as {
    data?: { mailboxes?: Array<{ resourceId: string; address: string }> };
  };
  const mailbox = info.data?.mailboxes?.find(
    (box) => box.address?.toLowerCase() === from.email.trim().toLowerCase(),
  );
  if (!mailbox?.resourceId || !/^[a-zA-Z0-9_-]+$/.test(mailbox.resourceId)) {
    return { ok: false, error: "The Hostinger token cannot access the selected sender mailbox." };
  }
  const response = await mailRequest(`${HOSTINGER_API}/mailboxes/${mailbox.resourceId}/send`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      to: [input.to],
      displayName: from.name,
      subject: input.subject,
      html: input.html,
    }),
  });
  return response.status === 204
    ? { ok: true }
    : {
        ok: false,
        error: `Hostinger did not accept the email (${response.status}).`,
      };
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
    if (provider === "hostinger") return await sendHostinger(key, from, input);
    let res: Response;

    if (provider === "resend") {
      res = await mailRequest("https://api.resend.com/emails", {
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
      res = await mailRequest("https://api.sendgrid.com/v3/mail/send", {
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
      res = await mailRequest("https://api.brevo.com/v3/smtp/email", {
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
      res = await mailRequest(`https://api.mailgun.net/v3/${domain}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${btoa(`api:${key}`)}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form.toString(),
      });
    } else if (provider === "zeptomail") {
      res = await mailRequest("https://api.zeptomail.com/v1.1/email", {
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
      res = await mailRequest("https://api.elasticemail.com/v4/emails/transactional", {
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
      res = await mailRequest("https://api.mailersend.com/v1/email", {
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
      res = await mailRequest("https://api.smtp2go.com/v3/email/send", {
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
      res = await mailRequest("https://api.postmarkapp.com/email", {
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
      return { ok: false, error: `Email provider rejected the request (${res.status}).` };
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
  } catch {
    return {
      ok: false,
      error: "Failed to reach the email provider.",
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
  code?: string,
): { subject: string; html: string } {
  const safeName = (applicantName?.trim() || "Applicant")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  const link = verificationLink.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
  const body = `
    <p style="font-size:15px;color:#334155;line-height:1.6;">Hello ${safeName},</p>
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      Thank you for registering with FARM STEW Tier 5. Please verify your email address
      by clicking the button below to activate your account and access the programme
      proposal application.
    </p>
    ${code && /^\d{6,10}$/.test(code) ? `<p>Or enter this one-time code on the verification page. Do not share it with anyone.</p><p style="font-size:24px;letter-spacing:4px;font-weight:700">${code}</p>` : ""}
    <div style="text-align:center;margin:28px 0;">
      <a href="${link}" style="display:inline-block;background-color:#4f8a3d;color:#ffffff;font-weight:700;font-size:15px;padding:14px 36px;border-radius:8px;text-decoration:none;">
        Verify My Email
      </a>
    </div>
    <p style="font-size:13px;color:#64748b;line-height:1.5;">
      If the button above doesn't work, copy and paste this link into your browser:<br>
      <a href="${link}" style="color:#4f8a3d;word-break:break-all;">${link}</a>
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
      This message tests email delivery from FARM STEW Tier 5 to your address.
    </p>`;
  return {
    subject: "FARM STEW Tier 5 — Email Delivery Test",
    html: brandedEmailWrapper("Email delivery is working", body),
  };
}
