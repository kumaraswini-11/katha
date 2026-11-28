# Spec 003 — api-gateway

## Goal

Single entry point for all client traffic (port 8080): proxying, session
validation, claims minting, and edge rate limiting — so downstream services
never re-validate sessions and never see unauthenticated traffic. Redis joins
the infrastructure in this step (blueprint allocation).

Blueprint acceptance: **claims verified by a test service.**

## In scope

- Fastify gateway service on 8080 (the reserved port)
- Proxy routing: `/api/auth/*` → auth-service:8081; everything else → 404 for now
- Session validation on protected routes (strategy per plan.md decision)
- Claims minting: validated session → EdDSA-signed `x-katha-claims` JWT downstream
  (the logger already redacts this header — the design anticipated this step)
- Edge hardening: strip-inbound (`authorization` + `x-katha-*`), request-id
  correlation, gateway JWKS endpoint for key distribution
- Redis in docker-compose: rate-limit storage + validation cache
- Edge rate limiting backed by Redis (closes the deferred-hardening ledger item)
- `services/echo` — blueprint-allocated test deployable, doubling as the reference
  implementation of service-side claims verification
- `packages/claims` — shared verification library (single implementation,
  consumed by echo and all future services)
- Web dev proxy repointed: `/api/auth` → 8080 instead of 8081 directly

## Out of scope (explicitly)

- TLS termination / Caddy — step 0.4
- Workspace/user/message services — their own steps
- JWT/OIDC token issuance — a candidate decision, not a commitment (see plan)
- `?next=` protected-shell redirect flow — 0.4 completion
- Websocket proxying — arrives with realtime-service (1.3)

## Acceptance criteria

- [ ] Unauthenticated request to a protected route → 401 at the gateway,
      never reaches downstream
- [ ] Valid session cookie → request proxied downstream WITH signed
      `x-katha-claims` (user id + expiry); test service echoes and verifies
- [ ] Tampered/expired/forged claims signature → rejected at the SERVICE
      (verification proven downstream, not just at the edge)
- [ ] Client-injected `x-katha-claims` / `authorization` headers → stripped at
      the edge; downstream sees only gateway-minted identity (injection proven
      impossible)
- [ ] Request missing claims reaching echo directly (bypass) → 401 at the
      service (fail-closed downstream, not just at the edge)
- [ ] Gateway `/.well-known/jwks.json` serves the public key with `kid`;
      echo verifies using it (no hand-copied keys)
- [ ] `x-request-id` minted/propagated at the edge and present in gateway,
      auth, and echo logs for one traced request
- [ ] Revoked session (sign-out) → immediately fails validation
      (cache correctness proven — no stale-auth window beyond documented TTL)
- [ ] Rate limiting persists across gateway restarts (Redis-backed, not memory)
- [ ] Auth flows keep working unchanged THROUGH the gateway
      (sign-up/sign-in/verify/reset via :8080 path)
- [ ] Web integration repointed to gateway; cookie topology unchanged (first-party)
- [ ] `pnpm lint` / `check-types` / `build` / `test` / `boundaries` green;
      service README written
