import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getEmailStatus, sendEmail, buildTestEmail, type EmailStatus } from "./email.server";

/** Reports whether outbound email delivery is configured (never exposes the key). */
export const getEmailConfig = createServerFn({ method: "GET" }).handler(
  async (): Promise<EmailStatus> => await getEmailStatus(),
);

/** Sends a delivery test to the given address. */
export const sendTestEmail = createServerFn({ method: "POST" })
  .validator((d) => z.object({ to: z.string().trim().email().max(254) }).parse(d))
  .handler(async ({ data }) => {
    const { subject, html } = buildTestEmail();
    const result = await sendEmail({ to: data.to, subject, html });
    if (!result.ok) throw new Error(result.error || "Failed to send the test email.");
    return { ok: true };
  });
