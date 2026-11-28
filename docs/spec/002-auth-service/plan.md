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

## Fastify research baseline (official docs, 2026-11-28)

- **Official production recommendations** (fastify.dev/docs/latest/Guides/Recommendations): reverse proxy in front in production — for us that role belongs to api-gateway (0.3), reinforcing the roadmap order; direct exposure in dev is fine.
- **Schema validation is the official security posture**: "a web framework is the first point of contact with untrusted data and must act as the first line of defense." Every custom route carries a JSON Schema for body/query/params — compiled by Ajv, zero-drift. Note: Better Auth endpoints validate internally; our custom surface (health) is tiny but follows the rule.
- **Never async work in validators** (DoS vector per official warning) — hooks for that.
- **Plugin ecosystem is official-first**: `@fastify/cors`, `@fastify/helmet`, `@fastify/rate-limit`, `@fastify/sensible` are the standardized security baseline — adopt the official plugins rather than hand-rolled middleware.
- **Swagger/OpenAPI verdict — deliberately NOT adopted for this service**: nearly the entire API surface is Better Auth's catch-all handler, not schema-carrying Fastify routes, so `@fastify/swagger` would document almost nothing. Better Auth ships its own `openAPI` plugin exposing its endpoint schemas — that is the correct documentation source if needed. Aggregated API documentation becomes meaningful at the gateway (0.3+); recorded as a deviation-reviewed decision, not an oversight.
- Prototype-poisoning mitigation is built into Fastify core (official guide) — no action beyond keeping framework current.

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

## Deferred hardening ledger

Items deliberately sequenced to later roadmap steps — recorded here so they
cannot be silently forgotten:

- **Rate-limit storage is `memory`** (per-instance, resets on restart). Correct
  for single-process dev; wrong for production multi-instance. When Redis
  arrives with the api-gateway (step 0.3), switch Better Auth to
  `secondary-storage` rate limiting and session caching — the skill-documented
  production posture.

- **Password hashing is Argon2id** (`@node-rs/argon2`, 64 MiB / t=3 / p=1 —
  documented reference parameters exceeding RFC 9106 minimums), replacing the
  scrypt default. Chosen before real users exist because hashes are NOT
  portable across algorithms: any future switch is a migration project
  (re-hash-on-next-sign-in or forced resets), never a config flip. Pre-existing
  dev/test users with scrypt hashes cannot sign in — reset or recreate them.
