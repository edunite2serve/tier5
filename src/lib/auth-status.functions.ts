import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export interface EmailStatusResult {
  exists: boolean;
  emailConfirmed: boolean;
  confirmedAt?: string | null;
  confirmationSentAt?: string | null;
  typoWarning?: string | null;
}

/**
 * Checks the real-time Cloud Auth confirmation state for an email address.
 * Used by /verify-email, /register, and /login to inform users if their
 * account is already confirmed, unconfirmed, or has a domain typo.
 */
export const checkEmailStatus = createServerFn({ method: "POST" })
  .validator((d: { email: string }) => z.object({ email: z.string() }).parse(d))
  .handler(async ({ data }): Promise<EmailStatusResult> => {
    const emailNorm = data.email.trim().toLowerCase();
    if (!emailNorm) {
      return { exists: false, emailConfirmed: false, typoWarning: null };
    }

    let typoWarning: string | null = null;
    if (emailNorm.includes("@famstew.org")) {
      typoWarning =
        "Did you mean @farmstew.org? The email was entered as @famstew.org (missing the letter 'r').";
    } else if (emailNorm.endsWith(".con")) {
      typoWarning = "Notice: The domain ends in '.con' instead of '.com'.";
    }

    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: list, error: listErr } = await supabaseAdmin.auth.admin.listUsers({
        page: 1,
        perPage: 1000,
      });
      if (listErr || !list?.users) {
        return { exists: false, emailConfirmed: false, typoWarning };
      }
      const found = list.users.find((u) => u.email?.toLowerCase() === emailNorm);
      if (!found) {
        return { exists: false, emailConfirmed: false, typoWarning };
      }
      return {
        exists: true,
        emailConfirmed: !!found.email_confirmed_at,
        confirmedAt: found.email_confirmed_at ?? null,
        confirmationSentAt: found.confirmation_sent_at ?? null,
        typoWarning,
      };
    } catch {
      return { exists: false, emailConfirmed: false, typoWarning };
    }
  });
