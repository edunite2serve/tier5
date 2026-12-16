# Tier 5 security and persistence audit (16 December 2026)

This repository is the existing GHL AI Studio application. **GHL Cloud DB is the only approved database.** Do not create or migrate to an independent Supabase project.

## Confirmed from source inspection

1. A public `ensureSuperadminAccount` server function reset a privileged account to a hardcoded password. It was callable by supplying a particular email address. **Removed in this branch.**
2. Authentication's login path triggered that function before validating a password. **Removed in this branch.**
3. An `authenticate` server function changed the stored role to Superadmin solely based on the email supplied by a caller. **Removed in this branch.**
4. Unverified account registration updated the password of an existing account without authentication. **Changed in this branch to resend verification without modifying credentials.**
5. Email verification during session restoration trusted in-app metadata as an alternative to Cloud Auth confirmation. **Changed to use Cloud Auth confirmation only.**
6. Server-side and UI registration password minimum was eight characters. **Raised to twelve in this branch.**
7. `src/lib/store.functions.ts` still uses `let store = createSeedData()`, an in-memory mock store. It is not durable GHL Cloud DB persistence.
8. `saveProposal`, `getAppData`, `updateProposalStatus`, `deleteProposal` and several other server functions have no effective request identity/authorization checks. Do not use these endpoints for production data.
9. `uploadBudgetPlan` validates filename/size but returns a fabricated URL instead of uploading file bytes. Do not treat its output as a real attachment.
10. There is no inspected SQL migration or schema proving a database-enforced one-proposal-per-partner constraint. A frontend restriction cannot substitute for it.

## Urgent follow-up prior to production

- Rotate/reset the previously hardcoded privileged account password through GHL Cloud Auth. Revoke existing sessions and audit sign-ins; the compromised password has existed in Git history and cannot be made secret by deleting current code.
- Disable live proposal submissions until authenticated, persistent GHL Cloud DB writes replace the demo store.
- Audit the existing Cloud DB schema and map organizations, applicants, proposals, communities, files and role memberships. Introduce RLS and a transaction-safe unique submitted-proposal constraint.
- Restrict all sensitive server functions using verified Cloud Auth identity, not user-provided email/role/by fields.
- Replace fake upload URLs with GHL Cloud Storage operations and test an actual PDF/DOCX/XLSX upload; use supported provider capabilities and fail clearly if unavailable.
- Configure delivery secrets through GHL protected environment settings, verify sender DNS and email delivery through external inbox tests.
- Only after the backend is secure, test GPS, section acknowledgements, final review, translations and responsive layouts on browser and mobile.

## Verification limits

These initial security edits have been reviewed through GitHub source content. A local build, tests, database migration and production deployment were not executed in this environment. This branch is for review, not an assertion of production readiness.
