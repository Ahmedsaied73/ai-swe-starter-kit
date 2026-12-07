# Architecture & Modularity Standards

> Read this document before designing new modules, adding endpoints, or introducing feature flags. Update `[REPLACE]` sections once when bootstrapping a repository.

---

## 1. System Topology

- **Frontend:** `[REPLACE: e.g., Next.js App Router / React SPA, state store, UI library]`
- **Backend:** `[REPLACE: e.g., Node.js / Express or Python / FastAPI, REST + WebSocket]`
- **Data & Queue:** `[REPLACE: e.g., PostgreSQL via Prisma/Drizzle, Redis + BullMQ]`
- **External Integrations:** `[REPLACE: e.g., Media CDN, Payment Provider, LLM Provider]`

---

## 2. Layered Boundaries & Strict Dependency Direction

Dependencies flow strictly **inward and downward**. Upper transport layers must never reach past the service layer into raw database tables or third-party vendor SDKs.

```text
[ Client UI / Pages / Components ]
               |
               v
[ Client Domain Services ]  --->  [ Central HTTP Client (lib/api-client.ts) ]
                                                 |
=================================================|=== Network / HTTP Boundary ===
                                                 v
[ Routes & Middlewares (auth, RBAC, CSRF, rate-limit, schema validation) ]
               |
               v
[ Controllers (HTTP parsing, status codes, response serialization) ]
               |
               v
[ Core Services (domain rules, transactions, state machines, access gates) ]
        |                                        |
        v                                        v
[ Data Access / ORM ]                  [ Integrations (integrations/<vendor>/) ]
```

### Enforceable Layer Rules (Verifiable in Diff)

1. **Routes & Controllers are thin:** Parse/validate inputs, call one domain service method, map domain results or typed errors to HTTP responses. Zero multi-step business logic, zero raw SQL/ORM transactions, zero vendor HTTP calls in controllers.
2. **Services own domain truth:** Business invariants, multi-table transactions, state-machine transitions, and authorization/access policies live in `services/`. Background workers, CLI scripts, and AI agent tools **call the exact same service methods** rather than re-implementing HTTP or DB logic.
3. **One-file vendor isolation:** Every external provider (payments, video streaming, email, object storage, LLM) is isolated behind a single adapter module under `integrations/<vendor>/` (or `services/<domain>/providers/<vendor>.ts`).
   - Core services consume **provider-agnostic types and normalized events** (`{ type: 'succeeded' | 'failed' | 'refunded', reference, amountMinor, currency }`), never vendor-specific field names.
   - Swapping or adding a provider requires adding one adapter file and one registry entry—zero edits to core domain logic.
4. **Raw-body webhook ordering:** Mount HMAC-verified webhook routes *before* global JSON body parsers (or capture raw buffers explicitly) so signature verification never breaks on re-serialized JSON.

---

## 3. Deep Modules Over Shallow Wrappers

Follow John Ousterhout's *Deep Modules* principle:
- **Good (Deep Module):** A small, obvious public interface (`evaluateAccessGate(userId, resourceId)`, `apiClient.post(path, body)`) hiding complex internal coordination (token refresh, envelope unwrapping, error mapping, multi-condition rules).
- **Bad (Shallow Module):** Pass-through wrapper classes, single-call micro-files, or 5-layer indirection where the interface is as complex as the implementation.
- **Test of a boundary:** Can a caller use the module safely without reading its internals? Can you change its internals without editing callers? If no, merge or redraw the boundary.

---

## 4. Single Sources of Truth

Eliminate drift by pinning every cross-cutting rule in exactly one module:

| Concern | Single Owner Pattern | Anti-Pattern to Reject |
| :--- | :--- | :--- |
| **Client HTTP & Auth Refresh** | `lib/api-client.ts` (credentials, 401 refresh lock, envelope unwrap, typed errors) | Raw `fetch()` or `axios` calls scattered inside UI components |
| **Typed Error Hierarchy** | `lib/errors.ts` (client) / `utils/AppError.ts` (server) with `statusCode` + machine `code` | String-matching `err.message.includes('not found')` |
| **Auth Bootstrap (Frontend)** | Single root initializer fetching `/me` once into store | Child components firing duplicate `/me` requests (causes waterfalls & 429s) |
| **Aggregate Resource Reads** | Consume parent aggregate payload (`GET /resources/:id`) across child views | Child widgets firing redundant secondary fetches for data already in payload |
| **Origin Allowlist** | Single `config/cors` module shared by both CORS and CSRF middlewares | Separate hardcoded origin arrays in multiple middlewares |
| **Design Tokens & UI Primitives** | Single token module / CSS variables + CLI-managed `components/ui/` primitives | Hand-editing generated primitives or scattering raw hex values |

### Standard API Envelope Contract

Keep response envelopes uniform across all new endpoints:

```json
// Success
{ "success": true, "data": { "id": "res_123" }, "meta": { "page": 1, "limit": 20, "total": 42 } }

// Error (always include a stable machine-readable code for 4xx/5xx branches)
{ "success": false, "error": "Resource is locked until prerequisite completes.", "code": "PREREQUISITE_GATE_LOCKED" }
```

---

## 5. Modular Feature-Flag Isolation

Optional subsystems (e.g., billing, notifications, AI background grading, admin copilot) must behave as detachable building blocks:

1. **Disabled = Unmounted (No Broken Stubs):** When `FEATURE_X_ENABLED=false`, do not mount its router or WebSocket namespace at all (requests cleanly return `404`), and emit one clear startup `[INFO]` log stating which flag disabled it so operators never confuse a disabled flag with a broken deployment.
2. **Core Never Imports Optional Internals:** Core services must never top-level-import optional module internals. Check `config.features.featureX` and invoke lazy-loaded, **never-throw boundary wrappers** (e.g., `enqueueJobSafe()`, `notifyEventSafe()`) so an optional module outage never crashes the primary user transaction.
3. **Server-Driven Feature Truth:** Expose active feature capabilities from an authenticated bootstrap endpoint (`GET /me` or `GET /config/features`). Never hardcode divergent flag assumptions on the client.
4. **Emergency Rollback Mode:** Frontend feature flags for rich/experimental inputs must degrade gracefully: disabling the flag reverts creation inputs to safe baseline controls while keeping existing persisted data readable.
5. **The Folder-Delete Test:** Deleting an optional module's folder with its flag set to `false` must leave app boot and all core user flows 100% green.

---

## 6. Background Jobs & Reconciliation Pattern

Whenever state spans your database and an external system (media processing, payment checkout, async AI worker):
1. Model lifecycle explicitly as a **finite state machine** (e.g., `PENDING -> PROCESSING -> COMPLETED | FAILED | EXPIRED`) with sticky terminal states (a late failure event can never downgrade a `COMPLETED` record).
2. Enforce idempotency via **Compare-And-Swap (`updateMany` with status precondition)** inside the same DB transaction as side effects, backed by unique constraints on external reference IDs.
3. Pair webhooks with a **periodic reconciliation job** (cron + distributed Redis lock) that polls or expires stale `PENDING`/`PROCESSING` records through the exact same event handler pipeline.

---

## 7. Architecture Decision Record (ADR) Template

Save significant architectural choices under `docs/decisions/NNNN-short-title.md`:

```markdown
# ADR-NNNN: [Short Decision Title]

- **Date:** YYYY-MM-DD
- **Status:** Proposed | Accepted | Superseded by ADR-XXXX

## Context
[What problem, constraint, or production failure mode forces a decision?]

## Options Considered
1. **[Option A]** — Pros / Cons / Operational cost
2. **[Option B]** — Pros / Cons / Operational cost

## Decision
We chose **[Option X]** because [concrete technical rationale].

## Consequences & Guardrails
- **Positive:** [What becomes simpler, safer, or faster]
- **Trade-offs:** [What complexity we accept]
- **Revisit Threshold:** [Measurable trigger to re-evaluate, e.g., ">150k rows or p95 > 50ms"]
```
