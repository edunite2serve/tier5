import { createFileRoute } from "@tanstack/react-router";
import { getEmailStatus, sendEmail, buildTestEmail } from "@/lib/email.server";

export const Route = createFileRoute("/api/email-test")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const to = url.searchParams.get("to") ?? "";
        const status = await getEmailStatus();
        if (!to) {
          return Response.json({ status });
        }
        const { subject, html } = buildTestEmail();
        const result = await sendEmail({ to, subject, html });
        return Response.json({ status, result });
      },
    },
  },
});
