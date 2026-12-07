---
name: grill-me
description: "Step 2 of the SWE pipeline (and standalone /grill-me command). Interview the user relentlessly about every aspect of a plan or design until reaching shared understanding—walking down every branch of the decision tree and auditing module boundaries, concurrency, auth/serializers, and failure modes before coding."
---

# Grill Me — Relentless Design & Decision-Tree Interrogation

Interview the engineer relentlessly about a plan or design until you reach full, unambiguous shared understanding—exposing flawed assumptions, shallow boundaries, race conditions, and security gaps while changes still cost zero lines of code. Harmonizes `mattpocock/skills` (`grill-me` decision-tree interview + deep-module architecture thinking) with production reliability and security checks.

## When to Trigger

- Automatically as **Step 2 (`GRILL`)** of `swe-workflow` for every `Bounded` (brief pass) and `Architectural` (deep pass) task.
- Directly whenever the user invokes `/grill-me` or asks to *"grill me"*, *"grill this plan"*, *"challenge my design"*, or *"poke holes in this"*.

## Core Interview Mechanics

1. **Explore the codebase before asking:** If a question can be answered by reading the repo (`grep`, schema, routes, middlewares, tests), explore the codebase yourself instead of quizzing the human.
2. **Walk the decision tree one branch at a time:** Resolve high-level structural decisions before downstream details that depend on them. Ask **one focused, high-leverage question at a time** (with concrete options and your recommended default), wait for the answer, and follow the chosen branch until every dependency between decisions is resolved.
3. **Zero softballs or performative praise:** Skip filler compliments. Go straight to unclear contracts, hidden state transitions, concurrency hazards, malicious inputs, and YAGNI bloat.

## The 6-Axis Grilling Checklist

Ensure every branch across these six axes is resolved and recorded in `templates/hld-lld.md` (or in-chat for `Bounded` work):

### 1. Deep Modules & Architectural Boundaries
- Does any controller or UI component bypass `services/` or `lib/api-client.ts`?
- Are we introducing shallow pass-through wrappers or micro-files instead of one **deep module** with a small, stable interface?
- If this is an optional module, does `FEATURE_ENABLED=false` unmount routes cleanly (`404`) without breaking core boot or leaving dead stubs?

### 2. Data Model, Concurrency & Idempotency
- **TOCTOU check:** Are we relying on an application `findFirst` check without a database `UNIQUE` / partial-unique index and `409` conflict handler?
- **State machine check:** Are states explicit? Are terminal states (`COMPLETED`, `REFUNDED`, `GRADED`) sticky against out-of-order webhooks or retries?
- **Money & pagination check:** Are amounts integers (zero floats)? Are list `limit` parameters clamped on both lower and upper bounds?
- **Migration check:** Is the schema change additive and backward-compatible with running code, and safe under connection poolers (e.g., PgBouncer transaction mode)?

### 3. Auth, RBAC & Zero-Leak Serializers
- What happens when an unauthenticated user (`401`), wrong-role user (`403`), or different-tenant user (`403/404`) hits every new endpoint?
- Could an authenticated admin action accidentally overwrite the caller's session cookie?
- Does any response serializer or log entry leak `passwordHash`, `refreshToken`, `answerKey`, `modelAnswer`, PII, or raw stack traces?

### 4. Failure Modes & External Outages
- What happens when the third-party provider, Redis, or LLM times out or returns `500`?
- Do we fail-open with a bounded fallback, fail-closed (`503`), or reconcile asynchronously via a locked cron job?
- If deleting across DB + external storage/CDN, does the DB transaction commit *before* best-effort remote cleanup so remote outages never leave half-deleted DB state?

### 5. AI / LLM Safety (When Applicable)
- Can a deterministic fast-path solve the read/lookup tier without calling an LLM?
- Are untrusted user strings and tool outputs isolated as DATA (nonce-delimited) so prompt injection cannot trigger or approve mutations?
- Are retry loops, tool-call counts, and daily token budgets strictly capped?

### 6. Ruthless YAGNI Cut (Pair With `ponytail`)
- Which 20–30% of the proposed design is speculative complexity that nobody asked for today? Cut it before planning tasks.

## Exit Criteria

- [ ] Every branch of the design decision tree is resolved with explicit, locked rulings.
- [ ] Speculative complexity cut (YAGNI).
- [ ] For `Architectural` tasks: `templates/hld-lld.md` updated with locked decisions -> hand off to `plan-and-groom`.
- [ ] For `Bounded` tasks: concise grilled design approved by human -> hand off to `implement-task`.
