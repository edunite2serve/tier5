// Run with Node 22.18+ using node --test tests/activation-email.test.mjs.
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { getEmailStatus, sendEmail, buildVerificationEmail } from "../src/lib/email.server.ts";
import { resolveOrigin, verifyActivation } from "../src/lib/verification.server.ts";

const env = process.env;
const fetch = globalThis.fetch;
const message = { to: "applicant@example.org", subject: "Test", html: "<p>Test</p>" };
let requests;

beforeEach(() => {
  requests = [];
  process.env = {
    HOSTINGER_MAIL_API_TOKEN: "fake-mail-token",
    EMAIL_PROVIDER: "hostinger",
    SUPABASE_URL: "https://cloud.example.org",
    SUPABASE_PUBLISHABLE_KEY: "fixture-only",
  };
  globalThis.fetch = async (url, init) => {
    requests.push({ url, init });
    throw new Error("Unexpected request");
  };
});
afterEach(() => {
  process.env = env;
  globalThis.fetch = fetch;
});

test("configuration is local and a generic key never goes to Hostinger or a list of providers", async () => {
  const status = await getEmailStatus();
  assert.equal(status.provider, "hostinger");
  assert.ok(!JSON.stringify(status).includes("fake-mail-token"));
  delete process.env.HOSTINGER_MAIL_API_TOKEN;
  process.env.EMAIL_API_KEY = "fixture-key";
  assert.equal((await sendEmail(message)).ok, false);
  delete process.env.EMAIL_PROVIDER;
  assert.equal((await sendEmail(message)).ok, false);
  assert.equal(requests.length, 0);
});

test("Hostinger sends only from the configured mailbox and accepts an empty 204 response", async () => {
  globalThis.fetch = async (url, init) => {
    requests.push({ url, init });
    if (init.method === "GET")
      return Response.json({
        data: {
          mailboxes: [
            { resourceId: "AC1", address: "other@example.org" },
            { resourceId: "AC2", address: "noreply@fsvlc.org" },
          ],
        },
      });
    return new Response(null, { status: 204 });
  };
  assert.deepEqual(await sendEmail(message), { ok: true });
  assert.deepEqual(
    requests.map((r) => r.url),
    [
      "https://api.mail.hostinger.com/api/v1/me",
      "https://api.mail.hostinger.com/api/v1/mailboxes/AC2/send",
    ],
  );
  for (const { init } of requests) {
    assert.equal(init.headers.Authorization, "Bearer fake-mail-token");
    assert.equal(init.redirect, "error");
    assert.ok(init.signal);
  }
  assert.deepEqual(JSON.parse(requests[1].init.body), {
    displayName: "FARM STEW Tier 5",
    to: [message.to],
    subject: message.subject,
    html: message.html,
  });
});

test("missing sender, rejected token and send failure stop delivery without reflecting provider secrets", async () => {
  for (const scenario of ["wrong sender", "rejected", "send error"]) {
    requests = [];
    globalThis.fetch = async (url, init) => {
      requests.push(url);
      if (scenario === "rejected" || init.method === "POST")
        return new Response("fake-mail-token", { status: 403 });
      return Response.json({
        data: {
          mailboxes: [
            {
              resourceId: "AC2",
              address: scenario === "wrong sender" ? "test@example.org" : "noreply@fsvlc.org",
            },
          ],
        },
      });
    };
    const result = await sendEmail(message);
    assert.equal(result.ok, false);
    assert.ok(!result.error.includes("fake-mail-token"));
    assert.equal(requests.length, scenario === "send error" ? 2 : 1);
  }
});

test("the activation email uses a trusted HTTPS origin and escapes the name", () => {
  const { html } = buildVerificationEmail(
    "<strong>Test</strong>",
    resolveOrigin() + "/verify-email?token_hash=fixture",
    "012345",
  );
  assert.match(html, /https:\/\/tier5\.fsvlc\.org\/verify-email/);
  assert.ok(!html.includes("<strong>Test</strong>"));
  assert.ok(html.includes("012345"));
  process.env.APP_URL = "http://example.org";
  assert.throws(() => resolveOrigin());
});

test("verification rejects an invalid code and returns no session to the browser", async () => {
  globalThis.fetch = async (url, init) => {
    requests.push({ url: String(url), body: init.body && JSON.parse(init.body) });
    if (String(url).includes("/logout")) return new Response(null, { status: 204 });
    if (requests[0].body.token === "000000" && requests.length === 1)
      return Response.json({ message: "Invalid OTP" }, { status: 400 });
    return Response.json({
      access_token: "fixture-access",
      refresh_token: "fixture-refresh",
      expires_in: 3600,
      token_type: "bearer",
      user: { id: "test-user", email: message.to, email_confirmed_at: "2026-12-16T12:00:00Z" },
    });
  };
  assert.equal(await verifyActivation({ email: message.to, code: "000000" }), null);
  for (const input of [{ email: message.to, code: "012345" }, { tokenHash: "fixture-hash" }]) {
    assert.deepEqual(await verifyActivation(input), { email: message.to });
    assert.equal(requests.at(-2).body.type, "email");
    assert.match(requests.at(-1).url, /logout\?scope=local/);
  }
});
