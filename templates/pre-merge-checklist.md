# Stage 04 Pre-Merge Ownership Checklist ("You Own It")

> **Rule:** An AI agent can write the diff, but **you** get paged at 3:00 AM when it breaks. Never merge a pull request until you can check every box below with firsthand evidence.

---

## 1. Full Diff Comprehension
- [ ] I have read **every changed line** in `git diff` myself (not just the AI's summary).
- [ ] I can explain *why* every new function, branch, query, and dependency exists without asking the AI.
- [ ] If this fails in production tonight, I know which log line, metric, or state column tells me why, and how to roll it back in `< 2` minutes.

## 2. Scope & Anti-Bloat Audit
- [ ] **Strict Scope:** Zero unrelated formatting churn, drive-by renames, or unplanned refactors outside the approved file map.
- [ ] **Library Over Custom Bloat:** No 300+ line custom parser, state engine, sanitizer, or UI primitive was hand-rolled where an existing repo helper or vetted library belongs.
- [ ] **YAGNI Clean:** Zero dead flags, unused parameters, `TODO` placeholders, or speculative "for future phase" wrappers.

## 3. Architecture & Data Integrity
- [ ] **Layer Discipline:** Routes/controllers/components do not bypass `services/` or `lib/api-client.ts` to hit DB tables, vendor SDKs, or raw `fetch()`.
- [ ] **Feature-Flag Isolation (If Applicable):** With the feature flag set to `false`, routes unmount cleanly (`404`), core flows stay green, and no broken stubs remain.
- [ ] **Concurrency & Migrations:** Uniqueness invariants have DB-level constraints + `409` conflict handling (no check-then-insert TOCTOU). Migrations are backward-compatible.

## 4. Security & Privacy Gate
- [ ] **Server-Side Enforcement:** Auth, RBAC role checks, resource ownership, and Zod/schema input clamping are enforced on the server—not just hidden in the UI.
- [ ] **Zero Data Leaks:** API serializers and logs strip passwords, tokens, API keys, internal answer keys/rubrics, PII, and stack traces.
- [ ] **AI Safety (If LLM/Agent Touchpoint):** Untrusted text/tool output is treated strictly as data (nonce-delimited), outputs are schema-validated, loops/retries are bounded, and mutating tools are approval-gated + audited.

## 5. Fresh Verification Evidence (Attached to PR)
- [ ] **Lint & Build:** Ran `[npm run lint && npm run build]` *after* the final commit (`exit 0`).
- [ ] **Automated Tests:** Ran `[npm test]` *after* the final commit (`exit 0`); new tests failed before the fix (Red) and passed after (Green). Zero weakened existing tests.
- [ ] **Browser Verification (When UI / Routing / Forms / Auth Changed):** Verified live flow and clean browser console via Playwright (`npx playwright cli`).

## 6. Continuous System Hardening
- [ ] If the AI made the same mistake twice during this task, I encoded a permanent 1-line rule in `AGENTS.md` Section 6 in this PR.
