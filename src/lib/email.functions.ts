import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { getEmailStatus, sendEmail, buildTestEmail, type EmailStatus } from "./email.server";

export const getEmailConfig = createServerFn({ method: "GET" }).handler(
  async (): Promise<EmailStatus> => await getEmailStatus(),
);

/** Test delivery is limited to the authenticated user's own verified inbox. */
export const sendTestEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const {
      data: { user },
      error,
    } = await supabaseAdmin.auth.admin.getUserById(context.userId);
    if (error || !user?.email || !user.email_confirmed_at)
      throw new Error("Sign in with a verified account first.");
    const result = await sendEmail({ to: user.email, ...buildTestEmail() });
    if (!result.ok) throw new Error(result.error || "Failed to send the test email.");
    return { ok: true };
  });
