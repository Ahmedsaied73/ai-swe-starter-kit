# AGENTS.md — Master Engineering & AI Workflow Rules

> **Authority:** This file is the highest-precedence engineering contract in this repository. User instructions and this file override any third-party skill defaults.

---

## 1. Project Snapshot & Commands

- **Project:** `[REPLACE: One-line description of product and primary users]`
- **Stack:** `[REPLACE: e.g., TypeScript, Next.js / Express, PostgreSQL + Prisma, Redis, Playwright]`
- **Working Directory:** `[REPLACE: Repo root or subfolder where commands must run]`

| Gate | Command | Required When |
| :--- | :--- | :--- |
| **Dev Server** | `[REPLACE: npm run dev]` | Local development & browser verification |
| **Lint** | `[REPLACE: npm run lint]` | Every code change |
| **Typecheck** | `[REPLACE: npm run typecheck]` | Every code change (or via build compiler) |
| **Automated Tests** | `[REPLACE: npm test]` | Every logic, API, service, or bug change |
| **Production Build** | `[REPLACE: npm run build]` | Before completion of any multi-file or config/UI task |
| **Browser / UI Check** | `[REPLACE: npx playwright cli ...]` | Any user-facing UI, route, form, or auth flow change |

---

## 2. Skill-First & Docs-First Gate

Before exploring files, asking clarifying questions, or editing code:
1. Check `docs/architecture.md` and `docs/clean-code-guidelines.md` (plus `docs/ai-engineering-guidelines.md` if touching LLM/RAG/agent code).
2. Load the active `SKILL.md` for your current workflow step (Section 3).
3. Never rationalize skipping a skill because a task "looks quick" or "familiar."

---

## 3. Mandatory Daily Pipeline & Skill Precedence Map

For every non-trivial task (new feature, multi-file bug fix, schema/API change, refactor, or ambiguous request), execute this exact sequence:

```text
1. RESEARCH  ->  2. GRILL  ->  3. PLAN  ->  4. BUILD  ->  5. REVIEW  ->  6. VERIFY
```

- **Fast-Path Exception:** Skip straight to **`4. BUILD`** (followed by **`6. VERIFY`**) **ONLY** for trivial 1-line fixes, literal typos, or copy tweaks with zero behavioral impact.
- **One-Way Complexity Ratchet:** If a "simple" fix reveals hidden coupling or schema/state impact mid-edit, **STOP**, revert or stash guesswork, and step back to `RESEARCH` / `GRILL`.

### Conflict-Free Skill Routing Table

This kit bundles **10 harmonized skills** in `./skills/`. When optional upstream community packs (`obra/superpowers`, `affaan-m/everything-claude-code`, `mattpocock/skills`, `vercel-labs/agent-skills`) are also installed, **precedence is strictly:**
`AGENTS.md` > `skills/swe-workflow` > **Primary Stage Owner** > **Bundled Modifier / Specialist** > **Optional Upstream Reference**.

| Step / Mode | Primary Owner (Wins Conflicts) | Bundled Specialist / Modifier (`./skills/`) | Optional Upstream Reference | Hard Exit Gate |
| :--- | :--- | :--- | :--- | :--- |
| **0. Orchestrator** | `skills/swe-workflow` | `skills/ponytail` *(minimal-diff YAGNI modifier: `lite\|full\|ultra`)* | `using-superpowers` | Scope classified; pipeline path announced. |
| **1. RESEARCH** | `skills/research-and-brainstorm` | `skills/ponytail` *(7-rung reuse ladder)* | `brainstorming` | Existing helpers + external libraries checked; design approved by human. |
| **2. GRILL** | `skills/grill-me` | `skills/security-audit` *(Guidance mode for trust boundaries)* | `improve-codebase-architecture` | Decision tree, races, auth boundaries, and failure modes resolved. |
| **3. PLAN** | `skills/plan-and-groom` | — | `writing-plans` | Zero-placeholder file map, API contract, and bite-sized tasks approved. |
| **4. BUILD** | `skills/implement-task` | `skills/ponytail` *(shortest complete working diff)* | `coding-standards`, `frontend-patterns`, `backend-patterns`, `api-design`, `systematic-debugging`, `react-best-practices` | Planned tasks implemented sequentially within strict scope. |
| **5. REVIEW** | `skills/code-review-and-security` | `skills/security-audit` *(Guidance mode on PRs; Full 6-phase mode ONLY on explicit `/security-audit` or pen-test requests)* | `security-review`, `requesting-code-review`, `receiving-code-review` | Zero Critical/Important defects across logic, architecture, and trust boundaries. |
| **6. VERIFY** | `skills/verify-before-completion` | `skills/playwright-skill` *(auto-detects dev server & executes real browser flows)* | `verification-before-completion`, `playwright-cli` | Fresh post-edit `lint`/`build`/`test` (+ Playwright when UI/auth touched) green. |

> **Conflict Resolution Notes:**
> - **`ponytail` vs. `verify-before-completion`:** `ponytail` minimizes *production code bloat and prose*, but **never** skips a repository's configured `lint`, `build`, integration test suite, or Playwright UI gate in Step 6.
> - **`code-review-and-security` vs. `security-audit`:** Daily feature PRs run `code-review-and-security` (consulting `security-audit` playbooks in **Guidance mode** without writing external audit folders). Run `security-audit` **Full 6-phase mode** only when explicitly auditing/pen-testing a codebase or release.
> - **`playwright-skill` vs. `npx playwright cli`:** Both satisfy Layer 3 browser verification—use `skills/playwright-skill` (`run.js` + `detectDevServers()`) for scripted multi-step flows, responsive screenshots, and reusable checks, or `npx playwright cli` for interactive snapshot inspection.

---

## 4. Core Engineering Guardrails

### 4.1 Library-First / Anti-Reinventing-the-Wheel
- **Check the repo first:** Reuse existing domain services, utilities, UI primitives, validation schemas, and HTTP clients.
- **Evaluate proven libraries second:** Before writing non-trivial custom infrastructure (parsers, rich editors, state machines, queue retries, auth/crypto,virtualization, date/currency math, HTML sanitization), check whether an installed dependency or a small, stable, actively maintained library solves it.
- **Never burn tokens on custom bloat:** Do not write a 500–3,000 line custom implementation when a 20-line integration with a battle-tested package is safer, accessible, and edge-case tested. Propose new dependencies during `RESEARCH` / `PLAN` with version, bundle/runtime footprint, and maintenance check.

### 4.2 Strict Scope Discipline
- Touch **ONLY** files and lines required by the approved task.
- Never opportunistically refactor adjacent code, rename unrelated symbols, or reformat untouched blocks "while you're in there."
- If you discover an unrelated bug or tech debt mid-task, log it in one bullet under **Discovered Follow-Ups** and stay on plan.

### 4.3 Lean Execution & Anti-Sycophancy Rigor
- **No Markdown spam:** Do not generate unrequested `STATUS.md`, `SUMMARY.md`, or retrospective files unless explicitly requested or defined as a Stage 01 plan deliverable.
- **No speculative abstractions:** Do not add config flags, interfaces, wrapper classes, or "for future use" hooks without two real callers or an explicit requirement (YAGNI).
- **Zero performative agreement:** During code review or debugging, never reply with *"You're absolutely right!"* or *"Great catch!"* before checking the codebase. Verify every claim technically, state facts, and push back with evidence when a suggestion breaks invariants or violates YAGNI.

### 4.4 Architecture, Error & Feature-Flag Boundaries
- **Layered calls only:** Transport/UI layers (`app/`, `routes/`, `controllers/`) never access the database or third-party vendor SDKs directly. Route through `services/` and isolate external vendors in `integrations/<vendor>/`.
- **Centralized HTTP & typed errors:** All client API calls go through the central HTTP client (e.g., `lib/api-client.ts`)—never raw `fetch()` in components. Handle errors with typed error classes (`instanceof`) and structured machine-readable `code` strings, never error-message substring matching.
- **Clean feature-flag isolation:** Disabled optional modules must unmount cleanly at boot (returning 404, never broken stub endpoints). Core modules must never import optional module internals directly—use feature-config checks and safe never-throw boundary wrappers.

### 4.5 Security Non-Negotiables
- Enforce authentication, RBAC, ownership checks, and schema validation (Zod / JSON Schema) **server-side** on every boundary. Client-side middleware/UI hides are UX signals, never security boundaries.
- Never leak secrets, password hashes, refresh tokens, internal answer keys, PII, or raw stack traces in API serializers or logs.
- Never commit `.env` files or real credentials. Put local test overrides in `.env.local` (gitignored) only.

---

## 5. Evidence Before Claims (Iron Law)

- **Fresh execution required:** Never claim tests pass, lint is clean, build succeeds, or a bug is fixed without running the exact verification command **after** your final edit and inspecting the full output and exit code.
- **Never rig the gate:** Never delete, skip (`.skip`), loosen assertions, or mutate a test just to make a failing build green. Fix the root cause in code (using the 4-phase root-cause protocol in `skills/implement-task/SKILL.md`), or escalate if a spec contract legitimately changed.

---

## 6. Repository-Specific Learned Rules (Living Ledger)

> **The Golden Rule:** Whenever an AI agent repeats the same mistake twice in this repository, encode a permanent, one-bullet mechanical rule below in the same PR.

- `[REPLACE Example 1 — Bundle Hygiene]: Never import server-side DOM/Node packages (e.g., isomorphic-dompurify / jsdom) into client components; use client-only equivalents.`
- `[REPLACE Example 2 — Data Fetching]: Consume aggregate data returned by GET /api/resources/:id directly; do not fire redundant secondary requests from child components.`
- `[REPLACE Example 3 — Concurrency]: Always pair pre-check UX validations with a database UNIQUE constraint and P2002/conflict catch to prevent TOCTOU race duplicates.`
