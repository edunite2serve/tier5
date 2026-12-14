/**
 * Email service — sends transactional email via the Resend API.
 * The API key is read from the RESEND_API_KEY secret (injected at call time).
 * This module is server-only: never import it from client code.
 */

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  fromName?: string;
  fromEmail?: string;
}

export interface EmailConfigStatus {
  configured: boolean;
  fromEmail: string;
  fromName: string;
}

const DEFAULT_FROM_EMAIL = "noreply@fsvlc.org";
const DEFAULT_FROM_NAME = "FARM STEW Tier 5";

/**
 * Returns whether the Resend API key is configured and the sender identity.
 * Reads env inside the function body (call-time injection).
 */
export function getEmailConfigStatus(): EmailConfigStatus {
  const hasKey = !!process.env["RESEND_API_KEY"];
  return {
    configured: hasKey,
    fromEmail: process.env["RESEND_FROM_EMAIL"] || DEFAULT_FROM_EMAIL,
    fromName: process.env["RESEND_FROM_NAME"] || DEFAULT_FROM_NAME,
  };
}

let resendUsableCache: { at: number; usable: boolean } | null = null;

/**
 * Cheap liveness probe for the Resend API key.
 *
 * Cloud Auth throttles a second confirmation email to the same address for 60
 * seconds, so we must never spend that budget on a send we know will fail. This
 * probe is cached briefly to avoid an extra round-trip on every request.
 */
export async function isResendUsable(): Promise<boolean> {
  const apiKey = process.env["RESEND_API_KEY"];
  if (!apiKey) return false;

  const now = Date.now();
  if (resendUsableCache && now - resendUsableCache.at < 5 * 60 * 1000) {
    return resendUsableCache.usable;
  }

  let usable = false;
  try {
    const res = await fetch("https://api.resend.com/domains", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    usable = res.ok;
  } catch {
    usable = false;
  }
  resendUsableCache = { at: now, usable };
  return usable;
}

export interface ResendDomainInfo {
  id: string;
  name: string;
  status: string;
}

export interface ResendDiagnostics {
  configured: boolean;
  fromEmail: string;
  domains: ResendDomainInfo[];
  error?: string;
}

/**
 * Reports the real Resend account state so the app can tell whether outbound
 * mail will actually be accepted (a domain must be verified before Resend
 * will deliver to arbitrary recipients).
 */
export async function getResendDiagnostics(): Promise<ResendDiagnostics> {
  const apiKey = process.env["RESEND_API_KEY"];
  const fromEmail = process.env["RESEND_FROM_EMAIL"] || DEFAULT_FROM_EMAIL;
  if (!apiKey) {
    return { configured: false, fromEmail, domains: [], error: "RESEND_API_KEY is not set." };
  }
  try {
    const res = await fetch("https://api.resend.com/domains", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!res.ok) {
      const text = await res.text();
      return {
        configured: true,
        fromEmail,
        domains: [],
        error: `Resend domains API returned ${res.status}: ${text.slice(0, 300)}`,
      };
    }
    const json = (await res.json()) as {
      data?: { id: string; name: string; status: string }[];
    };
    return {
      configured: true,
      fromEmail,
      domains: (json.data ?? []).map((d) => ({ id: d.id, name: d.name, status: d.status })),
    };
  } catch (err) {
    return {
      configured: true,
      fromEmail,
      domains: [],
      error: err instanceof Error ? err.message : "Failed to reach Resend.",
    };
  }
}

/**
 * Sends an email via the Resend API.
 * Returns { ok: true, id } on success or { ok: false, error } on failure.
 */
export async function sendEmail(
  input: SendEmailInput,
): Promise<{ ok: boolean; id?: string; error?: string }> {
  const apiKey = process.env["RESEND_API_KEY"];
  if (!apiKey) {
    return { ok: false, error: "Email service is not configured. Add the RESEND_API_KEY secret." };
  }

  const fromEmail = input.fromEmail || process.env["RESEND_FROM_EMAIL"] || DEFAULT_FROM_EMAIL;
  const fromName = input.fromName || process.env["RESEND_FROM_NAME"] || DEFAULT_FROM_NAME;
  const from = `${fromName} <${fromEmail}>`;

  const doSend = async (fromAddress: string) => {
    return fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [input.to],
        subject: input.subject,
        html: input.html,
      }),
    });
  };

  try {
    let res = await doSend(from);

    if (!res.ok) {
      const text = await res.text();
      let errMsg = `Resend API error (${res.status})`;
      try {
        const json = JSON.parse(text);
        if (json?.message) errMsg = json.message;
      } catch {
        if (text) errMsg = text;
      }

      // If domain is not verified yet, fallback to Resend's default onboarding sender
      if (
        !fromEmail.includes("resend.dev") &&
        (errMsg.toLowerCase().includes("domain") || errMsg.toLowerCase().includes("verify"))
      ) {
        console.warn(
          `[Resend] Domain ${fromEmail} not verified yet, retrying with onboarding@resend.dev...`,
        );
        const fallbackFrom = `${fromName} <onboarding@resend.dev>`;
        res = await doSend(fallbackFrom);
        if (res.ok) {
          const data = await res.json();
          return { ok: true, id: data?.id };
        }
      }

      return { ok: false, error: errMsg };
    }

    const data = await res.json();
    return { ok: true, id: data?.id };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to send email.",
    };
  }
}

/**
 * Builds a branded FARM STEW Tier 5 HTML email wrapper around body content.
 */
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

/**
 * Builds a verification email with a clickable confirmation link.
 */
export function buildVerificationEmail(
  applicantName: string,
  verificationLink: string,
): { subject: string; html: string } {
  const subject = "Verify Your Email — FARM STEW Tier 5";
  const body = `
    <p style="font-size:15px;color:#334155;line-height:1.6;">Hello ${applicantName},</p>
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      Thank you for registering with FARM STEW Tier 5. Please verify your email address
      by clicking the button below to activate your account and access the programme proposal application.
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
  return { subject, html: brandedEmailWrapper("Verify Your Email Address", body) };
}

/**
 * Builds a test email.
 */
export function buildTestEmail(to: string): { subject: string; html: string } {
  const subject = "Test Email — FARM STEW Tier 5";
  const body = `
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      This is a test email from the FARM STEW Tier 5 email service.
    </p>
    <p style="font-size:15px;color:#334155;line-height:1.6;">
      If you received this message, your email service (Resend) is correctly configured
      and ready to send verification links, notifications, and programme communications.
    </p>
    <p style="font-size:13px;color:#64748b;">Sent to: ${to}</p>`;
  return { subject, html: brandedEmailWrapper("Email Service Test", body) };
}
