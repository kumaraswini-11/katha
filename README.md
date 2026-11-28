<div align="center">

# KATHA (`कथा`)

**Real-time workspace messaging, engineered with architectural intent.**

_An enterprise-grade monorepo foundation for a phased, event-driven microservices chat platform._

[![CI](https://github.com/kumaraswini-11/katha/actions/workflows/ci.yml/badge.svg)](https://github.com/kumaraswini-11/katha/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-18181B?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-26-18181B?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![pnpm](https://img.shields.io/badge/pnpm-12-18181B?style=flat-square&logo=pnpm&logoColor=white)](https://pnpm.io/)
[![Turborepo](https://img.shields.io/badge/Turborepo-2-18181B?style=flat-square&logo=turborepo&logoColor=white)](https://turborepo.dev/)
[![Biome](https://img.shields.io/badge/Biome-2-18181B?style=flat-square)](https://biomejs.dev/)
[![Vitest](https://img.shields.io/badge/Vitest-5-18181B?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-18181B?style=flat-square)](./LICENSE)

[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-18181B?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-4.23-18181B?style=flat-square&logo=shadcnui&logoColor=white)](https://ui.shadcn.com/)
[![Base UI](https://img.shields.io/badge/Base_UI-1.9-18181B?style=flat-square)](https://base-ui.com/)

[![Fastify](https://img.shields.io/badge/Fastify_v5-planned-52525B?style=flat-square&logo=fastify&logoColor=white)](https://fastify.dev/)
[![TanStack Start](https://img.shields.io/badge/TanStack_Start-planned-52525B?style=flat-square)](https://tanstack.com/start)
[![Better Auth](https://img.shields.io/badge/Better_Auth-planned-52525B?style=flat-square&logo=betterauth&logoColor=white)](https://www.better-auth.com/)
[![WebSocket ws](https://img.shields.io/badge/WebSocket_ws-planned-52525B?style=flat-square)](https://github.com/websockets/ws)
[![PostgreSQL Drizzle](https://img.shields.io/badge/PostgreSQL_Drizzle-planned-52525B?style=flat-square&logo=postgresql&logoColor=white)](https://orm.drizzle.team/)
[![Redis](https://img.shields.io/badge/Redis-planned-52525B?style=flat-square&logo=redis&logoColor=white)](https://redis.io/)
[![Apache Kafka](https://img.shields.io/badge/Apache_Kafka-planned-52525B?style=flat-square&logo=apachekafka&logoColor=white)](https://kafka.apache.org/)

</div>

---

## Name and Intent

**Katha** (Sanskrit: _कथा_) means _conversation_, _narrative_, or _shared dialogue_.

Katha is being built as a high-signal workspace messaging platform: durable chat writes,
deterministic ordering, low-latency fan-out, explicit service ownership, and security boundaries
that are enforced rather than implied. The repository is intentionally developed one deployable at
a time, with every significant trade-off captured in versioned architecture documentation.

> **Repository status:** **Step 0.1 — workspace foundation complete.** The shared packages,
> toolchain, architecture blueprint, CI, and non-deployable `@katha/ui` design-system foundation
> are in place. `apps/` and `services/` are deliberate placeholders; no deployable application or
> backend service has been scaffolded yet.

---

## What Exists Today

The current codebase is the verified foundation on which the first service will be built.

| Area                     | Current implementation                                                                   |
| :----------------------- | :--------------------------------------------------------------------------------------- |
| Workspace orchestration  | Turborepo tasks with tag-based architectural boundary enforcement                        |
| Dependency governance    | pnpm workspaces, strict catalogs, exact versions, and a 7-day minimum release age        |
| Language toolchain       | TypeScript 7 on Node.js 26, strict ESM compiler presets, no legacy compiler options      |
| Linting and formatting   | Pure Biome for lint, format, import organization, and Tailwind class sorting             |
| Shared contracts         | Zod schemas for internal claims, canonical API errors, and service health responses      |
| Configuration            | Fail-fast environment parsing that reports invalid fields without exposing secret values |
| Observability foundation | Pino logger factory with service metadata, severity labels, timestamps, and redaction    |
| Continuous integration   | GitHub Actions workflow for install, lint, boundaries, typecheck, build, and tests       |
| Design-system foundation | Source-owned shadcn/ui primitives built on Base UI, Tailwind CSS v4, and semantic tokens |
| Architecture decisions   | Canonical blueprint plus supporting research documents under `docs/`                     |

### Shared packages

| Package            | Purpose                                                                              |
| :----------------- | :----------------------------------------------------------------------------------- |
| `@katha/tsconfig`  | TypeScript 7 compiler presets for Node.js services, libraries, and future React apps |
| `@katha/contracts` | Pure Zod schemas and constants shared across edge and service boundaries             |
| `@katha/config`    | Typed environment validation with secret-safe error reporting                        |
| `@katha/logger`    | Structured JSON logging with redaction of credentials and internal claims            |
| `@katha/ui`        | Source-owned accessible UI primitives, design tokens, and Tailwind v4 theme          |

Each package includes its own `README.md`, tests where meaningful, and independent typecheck and
test tasks. Compiled packages also expose explicit build tasks; `@katha/ui` is intentionally a
Just-in-Time source package consumed by future web bundlers.

---

## Architecture Direction

The canonical blueprint targets **nine planned deployables**, introduced only when their phase
requires them. They are **not implemented yet**:

```mermaid
flowchart TD
    Browser["Browser"] --> Edge["Caddy edge routing"]
    Edge --> Web["web (TanStack Start)"]
    Edge --> Gateway["api-gateway (sessions, claims, rate limits)"]
    Edge --> Realtime["realtime-service (sockets, presence, typing)"]

    Gateway --> Auth["auth-service"]
    Gateway --> User["user-service"]
    Gateway --> Workspace["workspace-service"]
    Gateway --> Message["message-service"]
    Gateway --> Media["media-service"]

    Message --> Outbox[("transactional outbox")]
    Outbox --> Kafka[("Kafka domain events")]
    Kafka --> Realtime
    Kafka --> Notifications["notification-service"]

    Media --> ObjectStorage[("object storage")]
```

The immediate roadmap begins with `auth-service`, then `api-gateway`, then the web shell. The
gateway is deliberately not a protocol-translating backend-for-frontend: it owns the trust
boundary, session verification, claims minting, rate limiting, and header hygiene while business
capabilities remain inside their owning services.

### Messaging invariants

The future chat implementation is designed around explicit correctness guarantees:

- **Durability before acknowledgment** — a message is acknowledged only after its durable write.
- **Gap-free ordering** — each conversation owns a transactional `seq` sequence.
- **At-least-once delivery with deduplication** — clients send `clientMessageId`; consumers are idempotent.
- **Transactional outbox** — domain events are written atomically with the business state change.
- **Ephemeral state stays ephemeral** — presence and typing use Redis TTL/pub-sub rather than durable chat storage.
- **Edge authentication, resource authorization** — identity is verified at the edge while each service authorizes its own resources.

---

## Technology Stack

### Implemented now

| Technology     | Role                                                                 |
| :------------- | :------------------------------------------------------------------- |
| Node.js 26     | JavaScript runtime for services, workers, and tooling                |
| TypeScript 7   | Strict end-to-end type safety with modern compiler constraints       |
| Turborepo 2    | Workspace task orchestration and architectural boundary checks       |
| pnpm 12        | Strict workspace isolation, catalogs, and reproducible installs      |
| Biome 2        | Formatting, linting, import organization, and Tailwind class sorting |
| Zod 4          | Runtime-validated contracts and environment schemas                  |
| Pino 10        | High-performance structured JSON logging                             |
| Vitest 5       | Unit and integration test runner                                     |
| React 19       | UI component runtime for the shared design-system package            |
| Tailwind CSS 4 | CSS-first utility styling and semantic design tokens                 |
| shadcn/ui      | Source-owned component generation workflow                           |
| Base UI        | Accessible, unstyled primitive behavior beneath the design system    |
| GitHub Actions | Continuous verification on pushes and pull requests                  |

### Planned by implementation phase

| Technology                     | Planned role                                                            |
| :----------------------------- | :---------------------------------------------------------------------- |
| Fastify v5                     | Backend HTTP services and gateway proxying                              |
| TanStack Start + Router + Vite | Web application shell and typed client routing                          |
| PostgreSQL + Drizzle ORM       | Relational data owned independently by each service                     |
| Redis                          | Presence, ephemeral fan-out, rate limits, caches, and BullMQ state      |
| Kafka (KRaft)                  | Durable domain-event streaming and replayable integration log           |
| BullMQ                         | Scheduled and retryable background jobs                                 |
| Better Auth                    | Self-hosted identity, sessions, credentials, and OAuth                  |
| `ws`                           | Controlled WebSocket transport with explicit reconnect/resume semantics |
| gRPC                           | Typed synchronous service-to-service calls where required               |
| OpenTelemetry                  | Distributed traces and service-level observability                      |
| Testcontainers + Playwright    | Infrastructure-backed integration tests and critical-browser journeys   |

Deployable application and service dependencies are introduced with the roadmap step that first
needs them. Non-deployable shared packages may be prepared independently when they do not scaffold
a future deployable; `@katha/ui` is the first such package.

---

## Workspace Layout

```text
katha/
├── apps/                    # Workspace placeholder for future frontend applications
├── services/                # Workspace placeholder for future backend services
├── packages/
│   ├── tsconfig/            # Shared TypeScript compiler presets
│   ├── contracts/           # Shared Zod contracts for claims, errors, and health
│   ├── config/              # Safe environment parsing and base service env schema
│   ├── logger/              # Shared Pino logger factory with sensitive-data redaction
│   └── ui/                  # Source-owned Base UI/shadcn primitives and design tokens
├── docs/
│   ├── blueprint.md         # Canonical architecture and decision record
│   ├── initial-blueprint-draft.md
│   └── research/            # Decision-supporting research documents
├── .github/workflows/       # Continuous integration
├── biome.json               # Lint, format, import, and class-sorting rules
├── turbo.json               # Task graph and architectural boundary policy
└── pnpm-workspace.yaml      # Workspace globs, catalogs, and supply-chain policy
```

---

## Getting Started

### Prerequisites

- **Node.js** `>= 26.0.0`
- **pnpm** `>= 12.0.0`

The repository pins `pnpm@12.15.0` through `packageManager` and enforces engine compatibility
through `.npmrc`.

### Clone and install

```bash
git clone https://github.com/kumaraswini-11/katha.git
cd katha
pnpm install
```

### Verify the workspace

```bash
pnpm ci:lint
pnpm boundaries
pnpm check-types
pnpm build
pnpm test
```

A successful run currently verifies the shared packages and workspace policies. There are no
application servers to start yet; `pnpm dev` is reserved for future deployables introduced by the
roadmap.

---

## Engineering Commands

| Command            | Purpose                                                  |
| :----------------- | :------------------------------------------------------- |
| `pnpm lint`        | Check formatting, lint rules, imports, and class sorting |
| `pnpm lint:fix`    | Apply safe Biome fixes                                   |
| `pnpm ci:lint`     | Run the read-only Biome verification used by CI          |
| `pnpm boundaries`  | Verify Turborepo package-boundary rules                  |
| `pnpm check-types` | Typecheck every workspace project                        |
| `pnpm build`       | Compile all buildable packages                           |
| `pnpm test`        | Run all unit and integration tests                       |
| `pnpm clean`       | Remove generated package build output                    |

Package-scoped example:

```bash
pnpm --filter @katha/contracts test
```

---

## Architectural Guardrails

Katha treats architecture as executable policy, not only documentation:

- **One deployable at a time.** Future services and infrastructure are not scaffolded prematurely.
- **No service-to-service source imports.** Services communicate through HTTP, gRPC, or Kafka contracts.
- **Applications never import services.** Frontend applications consume network contracts only.
- **Pure contracts package.** `@katha/contracts` remains a dependency-light Zod schema leaf.
- **Database per service.** Each future service owns its schema and least-privilege credentials.
- **Strict dependency catalog.** External dependency versions are centralized in `pnpm-workspace.yaml`.
- **Conventional Commits.** Small, focused commits explain why a change exists and support traceable history.
- **Editor-neutral tooling.** Formatting and lint behavior come from `.editorconfig` and Biome, not editor-specific settings.

The detailed enforcement rules are documented in [`AGENTS.md`](./AGENTS.md) and implemented in
[`turbo.json`](./turbo.json).

---

## Security Posture

### Implemented now

- Environment validation reports invalid fields without echoing raw secret values.
- The shared logger redacts passwords, tokens, secrets, cookies, authorization headers, and
  internal `x-katha-claims` payloads by default.
- `.gitignore` excludes environment files and local secrets.
- Least-privilege service ownership and secret-safe logging are mandatory repository rules.

### Designed for upcoming phases

- `httpOnly`, `Secure`, `SameSite=Lax` cookie sessions behind a single-origin edge.
- Gateway-only identity verification and short-lived EdDSA-signed internal claims.
- Single-purpose, short-TTL tickets for WebSocket authentication.
- Local service-side claims verification using only the public key.
- Resource-level authorization with cached workspace permissions and fail-closed behavior.
- Least-privilege database users and isolated Redis key prefixes per service.

The authoritative security design is in [`docs/blueprint.md`](./docs/blueprint.md).

---

## Roadmap

| Step | Scope                                                              | Status       |
| :--- | :----------------------------------------------------------------- | :----------- |
| 0.1  | Repository foundation, shared packages, boundaries, CI             | **Complete** |
| 0.2  | `auth-service` with Better Auth, credentials, and sessions         | Planned      |
| 0.3  | `api-gateway` with session checks, claims, and rate limiting       | Planned      |
| 0.4  | Web shell with authentication screens using `@katha/ui`            | Planned      |
| 1.1  | `workspace-service` for workspaces, members, roles, channels       | Planned      |
| 1.2  | `message-service` with ordering, history, reactions, outbox        | Planned      |
| 1.3  | `realtime-service` with ticket-authenticated socket fan-out        | Planned      |
| 1.4  | `user-service` for profiles, settings, and lazy provisioning       | Planned      |
| 2    | Realtime hardening, resume, presence, typing, authorization caches | Planned      |
| 3    | Notifications, email jobs, inbox, retries, and DLQ handling        | Planned      |
| 4    | Media uploads, object storage, thumbnails, and processing          | Planned      |
| 5    | Observability, load testing, moderation, SLOs, deployment          | Planned      |

The complete exit criteria, infrastructure timing, and reversal triggers are maintained in
[`docs/blueprint.md`](./docs/blueprint.md).

---

## Documentation

- [`docs/blueprint.md`](./docs/blueprint.md) — canonical architecture, decisions, invariants, and roadmap
- [`docs/research/`](./docs/research/) — research behind repository strategy, architecture, data, security, resilience, testing, and deployment
- [`docs/initial-blueprint-draft.md`](./docs/initial-blueprint-draft.md) — historical draft retained for decision traceability
- [`AGENTS.md`](./AGENTS.md) — engineering rules and non-negotiable repository constraints

---

## License

Distributed under the **MIT License**. See [`LICENSE`](./LICENSE) for details.
