# Plan 003 — api-gateway

## Research baseline (official docs + blueprint)

- Blueprint roadmap 0.3: "api-gateway (proxy, session check, claims mint,
  rate limit) — Redis — acceptance: claims verified by a test service"
- Blueprint note: services authorize correct-first-fast-second; the gateway
  is the single validation seam by design.
- Better Auth skills: `secondaryStorage` is the documented Redis integration
  (sessions + rate limits). `session.cookieCache` strategies exist
  (compact/jwt/jwe) but cache session DATA in the cookie — a different feature
  from edge validation, not a substitute.
- Rate-limit memory storage is the ledgered debt from 002 — this step pays it.

## THE central design decision: how the gateway validates sessions

Database-per-service forbids reading auth tables. Three honest options:

### Option A — introspection + Redis cache (recommended)

Gateway forwards the session cookie to auth-service's `get-session` endpoint.
Redis caches valid results with a short TTL (e.g. 30–60s) keyed by cookie hash.

- - Works with the sessions we already have — zero auth-service schema change
- - Revocation correct within TTL; active cache-bust on sign-out closes the
    window further (mechanism in the fault-tolerance section)
- - Simplest correct thing — the blueprint's own philosophy is correct-first
- − One internal hop per cache miss (~1ms localhost; irrelevant at this scale)
- − Cache TTL is a documented staleness window (bounded — see revocation notes)

### Option B — Better Auth JWT plugin + JWKS

Auth-service issues asymmetrically signed JWTs; gateway verifies with the
public key from a JWKS endpoint. Stateless at the edge, no shared secrets.

- - No internal hop; industry-standard microservice pattern; key rotation built-in
- − Revocation becomes the classic JWT problem: tokens valid until expiry even
  after sign-out. Mitigations (short TTL + denylist in Redis) reintroduce the
  state lookup the pattern exists to avoid
- − Reworks the session model we just built and verified
- − Premature: there is exactly ONE downstream consumer at this step

### Decision recorded

**Option A — confirmed by blueprint §7**, which prescribes exactly this
("verifies session with auth-service (short Redis cache)"). The analysis above
independently converged on the blueprint's existing decision; no deviation.

**Option A.** The gateway is the single validation seam either way, so JWT can
layer in later WITHOUT architectural change if measured latency ever justifies
it — the swap is internal to the gateway+auth pair, invisible downstream.
Choosing B now would buy performance nobody measured at the cost of revocation
correctness we just proved. This follows the roadmap note verbatim:
correct first, fast second.

## Independent review notes (challenge pass, not blueprint deference)

Each decision below was re-derived against industry practice, not accepted on
document authority:

- **Edge-minted identity tokens are a recognized enterprise pattern** — the same
  shape as service-mesh ext_authz minting and BeyondCorp-style access proxies:
  validate once at the edge, propagate a cryptographic artifact downstream.
  EdDSA specifically is the correct greenfield choice (deterministic — no ECDSA
  nonce-reuse failure class, small keys, fast verify; `jose` supports it
  natively). Verification MUST pin an algorithm allow-list — never accept `alg`
  from the token header alone (the classic alg-confusion attack class).
- **The introspection-vs-JWT trade is closer than originally framed.**
  OIDC-everywhere (every service independently verifies the SAME user JWT via
  JWKS) is the more "standard" enterprise pattern and is genuinely zero-trust.
  Introspection-first still wins FOR US, but for the honest reason: we are
  already built on opaque cookie sessions, the JWT session-model rework is real
  cost today, statelessness buys nothing at single-host scale, and the
  claims-minting seam means downstream services cannot tell the difference —
  migration stays cheap. Revocation latency (~60s cache TTL vs 5-15min JWT
  expiry) is a real but secondary advantage. Decision stands on sequencing
  economics, not on JWT being inferior.
- **Redis scrutiny, honestly**: rate-limit storage is the slam-dunk
  justification (correctness requirement, ledger debt). The validation cache is
  the weaker justification — at dev scale introspection is a ~1ms localhost hop
  and YAGNI argues skipping it. Kept because: (a) Redis is deployed regardless,
  marginal cost is small; (b) stale-while-error availability semantics are
  impossible without it; (c) retrofitting a cache seam into a hot auth path
  later is costlier than building it once now. Documented so the tradeoff is
  conscious, not cargo-culted.

## Service-side enforcement (added in challenge pass)

The claims model only holds if services cannot be bypassed:

- Every downstream service MUST reject requests lacking a valid claims JWT
  (signature + aud + exp, algorithm allow-listed) — fail-closed at the service,
  not just the edge. The gateway is the only minter, but services never assume
  the network path was honest.
- Network topology is the second layer, not the first: in dev, services run
  directly on the host (only postgres/mailpit/redis are containerized), so
  ports are inherently reachable — cryptographic enforcement is what protects
  us today. When services containerize (production shape), only the gateway
  publishes host ports; service ports stay on the internal network.
- The claims model therefore does not trust the network: even inside the
  compose network, a forged or absent claims header fails verification.

## Key management (added in challenge pass)

- EdDSA keypair generated once per environment; private key in gateway env
  only, never committed.
- Gateway exposes its own `/.well-known/jwks.json` (public key only, with
  `kid`) — services fetch/refresh it rather than distributing keys by hand.
  Standard key-distribution practice; rotation = publish new `kid` alongside
  old until tokens drain (~60s given claims TTL).

## Observability (added in challenge pass)

- Gateway mints/propagates `x-request-id` on every request (honors inbound if
  present from a trusted client, otherwise generates); all services include it
  in structured logs. Correlation is the minimum viable distributed tracing —
  cheap now, painful to retrofit.
- OpenTelemetry/metrics deferred consciously: single-host dev scale, logger
  seam already in place; revisit when a second real downstream exists.

## Rate-limit key strategy (added in challenge pass)

- Unauthenticated traffic: key by client IP (socket-derived, no spoofable
  headers until the documented proxy-trust step).
- Authenticated traffic: key by `sub` from validated claims — per-user limits
  immune to NAT-shared-IP collateral.
- `/api/auth/*` keeps its existing sensitive-endpoint limits at auth-service
  (defense in depth — the gateway layer adds, never replaces).

## Claims format — corrected to blueprint §7 (audit fix)

The blueprint already decided this, and its design is strictly better than
the HMAC draft originally written here: HMAC symmetric secrets let ANY service
that verifies also MINT — a compromised service could forge identities.
Asymmetric EdDSA means services hold only the public key: verify-only.

```text
x-katha-claims: <EdDSA-signed JWT, private key ONLY in the gateway>
  { sub: userId, email, sid: sessionId, aud, iat, exp: iat+60s, v: 1 }
```

- Services verify signature + `aud` + `exp` LOCALLY with the public key —
  no auth call, no shared secret; reject = 401
- `aud` (audience) scopes a claims token to its intended service class —
  minted per-request for the downstream being proxied to
- ~60s expiry: claims are a per-hop credential, never a session substitute
- Private key never leaves the gateway; rotation via key version (`v`/kid)
- Logger redaction of the header already in place since 0.2

**Strip-inbound (widened per blueprint §7):** the gateway strips BOTH
`authorization` AND the entire `x-katha-*` header family from client
requests — not just x-katha-claims. Clients cannot inject identity in
any form; only the gateway mints.

## Structure

```text
services/gateway/             — second deployable, turbo tag service
├── src/
│   ├── index.ts              — composition root, graceful shutdown
│   ├── server.ts             — fastify instance, routes, hooks
│   ├── config.ts             — env validation (REDIS_URL, AUTH_SERVICE_URL,
│   │                           CLAIMS_PRIVATE_KEY (EdDSA PKCS8) + CLAIMS_KEY_ID,
│   │                           ports)
│   ├── proxy.ts              — upstream routing (@fastify/http-proxy or
│   │                           undici — official-first research at build time)
│   ├── session.ts            — introspection client + Redis cache layer
│   └── claims-mint.ts        — signing only (EdDSA private key never leaves here)
└── (same repo standards: NodeNext, #imports, README, tests)

packages/claims/              — NEW shared leaf package (@katha/claims)
└── src/index.ts              — claims JWT verification + types + JWKS client:
                                the ONE implementation every service uses.
                                Verification logic must never be copy-pasted
                                per service — drift in security code is how
                                systems get breached. Gateway mints; this
                                package verifies; echo (and all future
                                services) consume.

services/echo/                — blueprint-allocated test deployable (settled,
                                no longer "service or harness"): minimal
                                Fastify service whose ONLY job is verifying
                                claims via @katha/claims and echoing the
                                decoded identity. Doubles as the reference
                                implementation every future service copies —
                                its value outlives the acceptance test.
```

docker-compose gains `redis` (pinned by digest, appendonly on — cheap in dev,
and AOF is what makes rate-limit state survive REDIS restarts; surviving
gateway restarts is inherent since the state lives outside the gateway). auth-service gains `secondaryStorage` wiring:
rate-limit storage moves memory → Redis, closing the 002 ledger item.

## Fault tolerance on the first service chain

The gateway creates the project's first runtime dependency chain
(edge → auth-service), so failure-mode design belongs in THIS step:

- **Introspection timeouts**: hard timeout (~2s) on every auth-service call —
  a hung upstream must never hang the edge. Exceeding it is a failure, not a wait.
- **Auth-down posture (blueprint §8, corrected in audit)**: NOT flat fail-closed.
  Sessions with a cache entry serve stale-while-error until TTL — an auth-service
  outage does not log out the world. Cache MISS with auth down = cannot validate
  = fail closed (401) — no new validations, which blueprint phrases as
  "no new logins". Unvalidated traffic NEVER passes: staleness applies only to
  previously-proven sessions inside their TTL.
- **Active cache-bust (corrected seam)**: sign-out is proxied THROUGH the
  gateway, so the gateway — not auth-service — hooks the successful sign-out
  response and deletes that cookie's cache entry. (The earlier draft proposed
  a databaseHook inside auth-service: wrong seam — auth-service must not know
  the gateway's cache exists.) Honest bound: password-reset revocation kills
  ALL of a user's sessions server-side, but the gateway only sees the one
  cookie in flight — other devices' cache entries expire naturally within TTL.
  The documented TTL is therefore the worst-case revocation window, active
  busting the common case.
- **Retries (blueprint §8)**: retries+jitter on idempotent operations only.
  Introspection is read-only = idempotent = retryable (bounded, jittered);
  mutations downstream are never blindly retried by the gateway.
- **Redis-down posture**: validation cache is an optimization, not a dependency —
  cache misses fall through to introspection. Rate limiting degrades to
  in-memory with a logged warning rather than dying (documented, deliberate).
- **Circuit breakers on auth/Redis hops (blueprint §8 mandates them)**:
  a lightweight breaker per upstream dependency — open after consecutive
  failures, half-open probe, close on recovery. Small mechanism, prevents
  the edge from hammering a struggling auth-service; NOT premature because
  the blueprint assigns it to exactly these dependencies.

## Distributed-consistency practices — sequencing note (answered for the owner)

Sagas, idempotency keys, outbox/inbox are NOT forgotten — the blueprint
sequenced them by applicability, and none applies to what exists yet:

- **Sagas** require one user action writing across multiple services. Today
  every mutation writes exactly one database (auth_db, owned by better-auth —
  which is precisely why auth-service emits no events: it cannot write an
  outbox row atomically with better-auth's own writes, blueprint §analysis).
  First saga candidates arrive with workspace provisioning (1.1/1.4);
  the blueprint already chose choreographed-via-Kafka.
- **Idempotency** is already designed in where it will matter:
  `clientMessageId` on message sends (1.2). Auth mutations today are
  internally idempotent or defended by better-auth itself.
- **Outbox/inbox** arrive with Kafka at message-service (1.2) per the
  blueprint's write-(msg + seq + outbox)-in-one-transaction design.

## Web topology change (small but important)

```text
browser → vite:3000 ──/api/auth──► gateway:8080 ──► auth:8081
```

One-line dev-proxy repoint. BETTER_AUTH_URL unchanged (still the web origin).
In production the same shape holds: edge → gateway → services.

## Verification approach

- Live drill per acceptance criteria, including the negative proofs
  (tampered claims, revoked session, unauthenticated)
- The test service: minimal Fastify echo downstream that verifies claims and
  returns the decoded identity — proof the contract works end-to-end
- Rate-limit restart test: hit limit, restart gateway, limit state survives

## Explicit non-goals this step

No TLS, no websocket upgrade handling, no service discovery — a static route
table is honest at two services. No Swagger aggregation yet (the 002 note:
docs become meaningful when custom routes exist — the gateway is a proxy,
not an API surface).
