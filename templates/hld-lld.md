# High-Level & Low-Level Design (HLD / LLD): [Feature Name]

- **Date:** YYYY-MM-DD
- **Research Brief:** `[Link to research.md]`
- **Feature Flag:** `[e.g., FEATURE_X_ENABLED (default: false) or Core Always-On]`

---

## 1. High-Level Design (Component Boundaries & Data Flow)

```text
[Client UI] -> [apiClient] -> [Route + Auth/RBAC/Zod Middleware] -> [Controller] -> [Service] -> [DB / Integration Adapter]
```

- **Module Interface (Deep Module Contract):**
  - **Entry point(s):** `[Exact service function signatures exposed to callers]`
  - **Hidden internals:** `[State coordination, retry logic, vendor mapping encapsulated inside]`
- **Feature-Flag Behavior (If Optional Module):**
  - **When `false`:** Router unmounted (`404`), core boundary wrapper no-ops safely, startup `[INFO]` log emitted.
  - **Rollback Path:** Flip flag to `false`; existing stored records degrade cleanly in read-only UI.

---

## 2. Low-Level Design: Schema, State & Contracts

### 2.1 Data Model & Migration Safety
- **Tables / Columns Added or Modified:** `[Exact schema diff]`
- **Constraints & Indexes:** `[UNIQUE constraints for TOCTOU protection; query indexes justified by volume/EXPLAIN]`
- **Migration Rollout:** `[Additive-first? Backfill required? Safe under zero-downtime deploy?]`

### 2.2 State Machine (If Stateful / Async)
| Current State | Event / Trigger | Next State | Side Effects (Transactional / Post-Commit) |
| :--- | :--- | :--- | :--- |
| `PENDING` | `provider.succeeded` | `COMPLETED` (sticky) | CAS `updateMany` + grant entitlement in 1 tx |
| `PENDING` | `timeout > 30m` | `EXPIRED` | Reconciler job marks expired |
| `COMPLETED` | `late provider.failed` | `COMPLETED` (no-op) | Ignored; sticky terminal state |

### 2.3 API & Error Code Contract
- **Endpoint:** `[METHOD /api/path]` — **Auth / Role:** `[e.g., Authenticated + ADMIN]`
- **Request Schema (Zod):** `[Exact fields, clamping, limits]`
- **Success Payload (`200/201`):** `{ "success": true, "data": { ... } }` *(Verify zero leaked secrets/keys)*
- **Structured Error Codes:**
  - `400 INVALID_INPUT` — Schema or param validation failed
  - `403 [DOMAIN_GATE_CODE]` — Specific authorization or prerequisite failure
  - `409 [CONFLICT_CODE]` — Duplicate / concurrent state conflict (`P2002` backstop)

---

## 3. Edge Cases, Concurrency & Failure Modes (GRILL Ledger)

| Scenario | Failure / Race Risk | Deterministic Mitigation |
| :--- | :--- | :--- |
| Concurrent duplicate requests | Check-then-insert TOCTOU creates 2 rows | DB `UNIQUE` index + catch conflict -> `409` or idempotent return |
| External vendor / Redis outage | Hanging request or crashed core transaction | Request timeout + fail-open/fail-closed policy + reconciliation cron |
| Auth / Session collision | Admin action overwrites caller cookie or leaks fields | Preserve active session; explicit DTO field whitelist |
| Malformed / adversarial input | XSS, SQLi, prompt injection, oversized payload | Hard byte/block caps, parameterized queries, DOMPurify / nonce delimiters |

---

## 4. Locked Decisions (From `GRILL` Session)
| # | Question Grilled | Locked Ruling (Do Not Re-Open During BUILD) |
| :- | :--- | :--- |
| 1 | `[Question]` | `[Decision]` |
