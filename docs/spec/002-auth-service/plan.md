# Plan 002 — auth-service

## Research baseline (official docs, 2026-11-28)

- **Better Auth 1.7.x** is current. ESM-only — matches our NodeNext/TypeScript 7 setup natively.
- **Official Fastify integration** (better-auth.com/docs/integrations/fastify): catch-all route on `/api/auth/*` for GET+POST, converting Fastify requests to Fetch API `Request` via `fromNodeHeaders` — no third-party plugin needed (`fastify-better-auth` exists but official pattern is dependency-free; prefer official).
- **Drizzle adapter is official**: `better-auth/adapters/drizzle` with `provider: "pg"` — aligns with our PostgreSQL/Drizzle stack decision.
- **Required env**: `BETTER_AUTH_SECRET` (32+ chars), `BETTER_AUTH_URL`; `BETTER_AUTH_SECRETS` for rotation.
- CLI generates its schema into the Drizzle schema — migration workflow: Better Auth CLI `generate` then Drizzle migrate (exact mechanics to verify during implementation).

## Research additions (owner-directed decisions, 2026-11-28)

- **React Email official monorepo pattern** (react.email/docs/getting-started/monorepo-setup): dedicated workspace package (`packages/transactional`), templates in `emails/`, `email dev` preview server, `render()` → HTML string + nodemailer transport. Adopted wholesale — and because notification-service (step 3) will also send email, the shared package is correct rather than templates inside auth-service.
- **Port allocation (owner decision):** 8080 reserved for api-gateway (0.3); services take 8081+ in roadmap order. auth-service = 8081. Vite proxy targets it.
- **Neon later, Docker now (owner decision):** DATABASE_URL env-driven from day one — Neon migration at project completion is a connection-string swap, zero code change. No Neon serverless driver now; plain `pg` Pool.
- **Resend later, SMTP now (owner decision):** Mailpit in docker-compose (maintained MailHog successor — SMTP capture + web UI at :8025). EmailSender interface: `send(to, subject, html)` — Resend implementation later is a new file behind the same interface, not a refactor.

## Implementation order (draft — refine during implementation)

1. Infrastructure first: docker-compose Postgres + Mailpit, service database + least-privilege user, `.env.example`.
2. `services/auth` scaffold per repo rules: Fastify 5, `#/*` imports, `@katha/logger`, health endpoint, env validation at boot, graceful shutdown.
3. `packages/transactional` per official React Email monorepo setup: verification + password-reset templates (branded, table-layout, inlined styles per email-client reality).
4. Better Auth instance: drizzle adapter, email+password, verification/reset hooks rendering templates → nodemailer → Mailpit SMTP.
5. Contracts alignment: verify `@katha/contracts` password/name bounds match Better Auth reality; adjust the contract or the config so there is exactly one source of truth.
6. Web integration: implement `createBetterAuthActions` in `apps/web` (reference blueprint already evaluated — error-code mapping, honest failure shapes); same-origin `/api/auth/*` proxying in the Start server so cookies are first-party.
7. Multi-state auth screens land here — verify-email pending/success/error, reset invalid-link — now driven by real backend states, not invented ones.
8. Google OAuth after credentials flow is green; if Google cloud config isn't available, descope honestly (hide the button) rather than ship dead UI.
9. Rate limiting: interim protection at the service (Better Auth built-in or `@fastify/rate-limit`) pending the gateway in 0.3.

## Key decisions (to be filled as made)

| Decision                                                     | Rationale                                                                                                          |
| :----------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------- |
| Official Fastify catch-all over `fastify-better-auth` plugin | dependency-free official pattern; one less pre-1.0-adjacent dependency                                             |
| Dev email capture over real provider                         | verification flow testable end-to-end locally; provider config arrives with notification work (step 3)             |
| `packages/transactional` shared, not inside auth-service     | official React Email monorepo pattern + notification-service (step 3) will consume it — correct owner from day one |
| Mailpit over MailHog                                         | actively maintained successor, same zero-config SMTP capture                                                       |
| `pg` Pool now, Neon later via env swap                       | no serverless driver complexity before it is needed; DATABASE_URL is the single seam                               |
