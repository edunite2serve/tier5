# Tier 5 activation email

This integration uses the existing GHL Cloud Auth project. Hostinger Mail sends the activation message over HTTPS. GHL Cloud Auth creates and validates each verification code and link. Applicants sign in with their password after verification.

## Set up the sender

1. In Hostinger Email, open the domain's **Agentic Mail → API access** page. Revoke any token that has been shared. Issue a fresh Mail API token scoped to the sending mailbox and the permissions needed to look it up and send mail.
2. Save the values below as private server settings for the Tier 5 project. Keep tokens out of chat, Git, the browser and any `VITE_` variables. A hosting API token and an SMTP mailbox password cannot authenticate Mail API requests.
3. Apply the private settings in the intended environment. Review the selected sender and domain before inviting anyone.

| Server setting | Value |
| --- | --- |
| `EMAIL_PROVIDER` | `hostinger` |
| `HOSTINGER_MAIL_API_TOKEN` | New scoped Mail API token in the secret store |
| `EMAIL_FROM` | `FARM STEW Tier 5 <noreply@fsvlc.org>` |
| `APP_URL` | `https://tier5.fsvlc.org` for production. Use the trusted HTTPS test origin in staging. |

Keep the Cloud-managed Supabase settings in place. The separate `EMAIL_API_KEY` is unused for Hostinger. Remove any obsolete key after checking other consumers. Existing services with ambiguous API keys need an explicit `EMAIL_PROVIDER`.

## Check before rollout

- Run `node --test tests/activation-email.test.mjs` under Node 22.18+ after installing the app dependencies. This uses simulated requests.
- In a controlled environment, have an authorised tester use **Settings → Email & Notifications → Send test**. The server uses the verified address of the signed-in account. Check the actual inbox and spam folder. Provider acceptance alone does not confirm arrival.
- Use a test applicant. Confirm the email comes from the intended sender, the registration page contains no code, invalid codes fail, and a fresh code or link takes the applicant to password sign-in. Confirm that the wrong password is rejected and a valid password opens the application.
- On a provider error, check the sending mailbox, token permissions, plan limits and provider logs. Never include tokens, activation links or codes in shared logs.

If no external service or token is selected, registration uses the existing managed Cloud Auth delivery path. An explicitly configured but failing service reports failure and does not send the credential elsewhere.

See the [Hostinger Mail API](https://docs.hostinger.com/emails/mail-api.md), [token permissions](https://docs.hostinger.com/emails/agentic-mail.md) and [send operation](https://github.com/hostinger/mail-api-typescript-sdk/blob/main/docs/SendApi.md).
