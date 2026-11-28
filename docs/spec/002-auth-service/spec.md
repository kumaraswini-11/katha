# Spec 002 — auth-service (step 0.2)

**Status:** planning · **Roadmap position:** step 0.2 — first real deployable, first database

## Context

First deployable service in the monorepo. Blueprint contract (docs/blueprint.md):

- Identity only: credentials, sessions, OAuth accounts, email verification — security isolation is the reason it exists as its own service.
- Exit criteria for 0.2: **signup/login via direct HTTP** against the service.
- Postgres arrives with this step — first database in the system; database-per-service with least-privilege credentials.
- The Better Auth **organization plugin is NOT used** — membership/roles live only in workspace-service (step 1.1).
- auth-service publishes nothing that must be reliable; user-service lazy-provisions profiles from claims later. No Kafka dependency in this step.
- Claims carry no workspace/org data.

Field ownership: email, email-verified, password, OAuth accounts → auth-service. Display name/avatar/settings → user-service (1.4). **Tension to resolve in planning:** Better Auth `signUp.email` requires `name` — the web UI already collects it; decision needed on whether auth-service stores it as pass-through data or the sign-up contract changes.

## Goals

1. `services/auth` — Fastify 5 service mounting the Better Auth handler at `/api/auth/*`, NodeNext TypeScript 7, `#/*` subpath imports per repo rules.
2. Better Auth with email+password: sign-up, sign-in, sign-out, sessions (httpOnly SameSite=Lax cookies), email verification flow, password reset flow.
3. PostgreSQL via Drizzle adapter — migrations owned by this service, its own database, least-privilege user. **Now:** Postgres in local docker-compose only. **Later:** Neon when the project completes — connection is env-driven (DATABASE_URL), so the swap is config-only; no Neon-specific tooling now.
4. Google OAuth as a second provider (the button already exists in the UI).
5. Verification emails — React Email templates in `packages/transactional` (official monorepo pattern), rendered to HTML and sent via nodemailer. **Now:** SMTP to Mailpit in docker-compose (local capture, zero external dependency). **Later:** Resend when the project completes — the EmailSender interface makes this a config-only swap. Dev fallback: links also written to `.dev-emails/` so flows are testable even without the SMTP container.
6. Service hardening per repo rules: `@katha/logger` (no secrets/PII/cookies logged), health endpoint, graceful shutdown, env validation at boot.
7. Web integration seam: implement `createBetterAuthActions` in `apps/web` per the reference blueprint — the auth UI stops being honest-pending for sign-in/sign-up/verify/reset. Same-origin proxying of `/api/auth/*` so cookies stay first-party.
8. Local dev infrastructure: docker-compose for Postgres + Mailpit (and only those — Kafka/Redis arrive with their steps).

## Non-goals

- No organization/workspace membership, roles, or invitations (workspace-service, 1.1).
- No api-gateway, claims minting, or rate limiting (0.3) — direct HTTP access in this step.
- No Kafka/outbox/events — auth publishes nothing reliable by design.
- No user profiles/settings (user-service, 1.4).
- No `?next=` redirect flow hardening beyond what the actions seam needs — full safe-redirect flow lands with the protected shell (0.4 completion).
- No deployment configuration — local dev only in this step.

## Acceptance criteria

- [x] Sign-up with email+password via direct HTTP returns a session cookie; wrong-password sign-in returns `INVALID_EMAIL_OR_PASSWORD` (verified live: user created, session token issued, Mailpit captured the branded verification email).
- [x] Email verification: link in the dev-captured email verifies the account (verified live — `emailVerified` flipped, redirect to web success state); invalid-token state renders via the same validateSearch mechanism proven on reset.
- [x] Password reset verified end-to-end: branded email captured in Mailpit, token extracted, reset accepted, new password signs in (200), old password rejected (401).
- [x] Sessions persist across restarts (database-backed — sessions survived repeated tsx restarts during development), sign-out revokes (verified live: `{"success":true}` then `get-session` returns null).
- [x] Web UI: real sign-up → verify → sign-in flow verified end-to-end through the exact browser path (same-origin `/api/auth` proxy); honest-pending stubs replaced by the real `better-auth` adapter. Owner visual confirmation in an actual browser remains as a courtesy pass.
- [ ] Google sign-in works or is explicitly descoped with the button hidden (honest UI).
- [x] Migration workflow: Better Auth CLI generates schema, drizzle-kit generates SQL, boot-time migrator applies (verified live — 4 tables owned by `auth_service`).
- [x] `pnpm lint` / `check-types` / `build` / `test` / `boundaries` green; service README written.
- [x] No secrets in code/logs (scan clean, `.env` gitignored, logger redaction covers passwords/tokens/cookies); `.env.example` documents every required variable in grouped sections.

## Open research questions (resolve in plan.md before implementation)

1. Better Auth current version + Fastify integration specifics (official docs — handler mounting, body parsing order, trusted origins).
2. Drizzle adapter vs. core-node pool — official Better Auth recommendation for Postgres.
3. Email verification in dev without a provider: official testing guidance vs. capture interface.
4. Session strategy: Better Auth database sessions vs JWT plugin — blueprint assumes opaque sessions + future JWKS at gateway (0.3); confirm shape compatibility.
5. Rate limiting at the service level in the interim before the gateway exists (Better Auth built-in vs Fastify plugin).
6. Zod schema alignment: `@katha/contracts` bounds must mirror Better Auth's actual validation (password min 8 default, name requirements).
