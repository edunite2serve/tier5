import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  sendEmail,
  getEmailConfigStatus,
  getResendDiagnostics,
  buildTestEmail,
  buildVerificationEmail,
  type EmailConfigStatus,
  type ResendDiagnostics,
} from "./email.server";

/**
 * Returns the current email service configuration status (whether the
 * RESEND_API_KEY secret is set, plus the sender identity). Does NOT expose
 * the secret value itself.
 */
export const getEmailConfig = createServerFn({ method: "GET" }).handler(
  async (): Promise<EmailConfigStatus> => {
    return getEmailConfigStatus();
  },
);

/**
 * Reports the live Resend account state (verified sending domains) so the
 * settings screen can show whether outbound mail will actually be delivered.
 */
export const getEmailDiagnostics = createServerFn({ method: "GET" }).handler(
  async (): Promise<ResendDiagnostics> => {
    return getResendDiagnostics();
  },
);

/**
 * Sends a test email to verify the Resend integration is working.
 */
export const sendTestEmail = createServerFn({ method: "POST" })
  .validator((d) => z.object({ to: z.string().email() }).parse(d))
  .handler(async ({ data }) => {
    const { subject, html } = buildTestEmail(data.to);
    const result = await sendEmail({ to: data.to, subject, html });
    if (!result.ok) {
      throw new Error(result.error || "Failed to send test email.");
    }
    return { ok: true, id: result.id };
  });

/**
 * Sends a branded verification email via Resend. Called after a successful
 * Cloud Auth signUp so the applicant receives a professional, branded
 * confirmation link in addition to Cloud's built-in email.
 */
export const sendVerificationEmail = createServerFn({ method: "POST" })
  .validator((d) =>
    z
      .object({
        email: z.string().email(),
        name: z.string().min(1).max(200),
        verificationLink: z.string().url(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { subject, html } = buildVerificationEmail(data.name, data.verificationLink);
    const result = await sendEmail({ to: data.email, subject, html });
    if (!result.ok) {
      throw new Error(result.error || "Failed to send verification email.");
    }
    return { ok: true, id: result.id };
  });
