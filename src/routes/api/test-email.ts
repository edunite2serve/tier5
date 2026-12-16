import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/test-email")({
  server: {
    handlers: {
      GET: async () => {
        const key = process.env["EMAIL_API_KEY"] || "";
        try {
          const res = await fetch("https://api.resend.com/domains", {
            headers: { Authorization: `Bearer ${key}` },
          });
          const text = await res.text();
          return Response.json({ status: res.status, text });
        } catch (e) {
          return Response.json({ error: String(e) });
        }
      },
    },
  },
});
