---
name: code-review-and-security
description: "Step 5 of the SWE pipeline. Use after implementation or when reviewing a PR/diff to audit plan compliance, layered architecture, clean code, OWASP/auth/serializer security, and handle review feedback without performative agreement."
---

# Code Review & Security Audit

Evaluate the actual `git diff` with cold technical rigor before verification or merge. Harmonizes `obra/superpowers` (`requesting-code-review`, `receiving-code-review`), `affaan-m/everything-claude-code` (`security-review`), `ponytail` minimal-diff discipline, and Cloudflare's `security-audit` (**Guidance mode** trust-boundary rules: confirm a concrete lower-trust principal crossing a boundary with real impact—no speculative false positives; escalate to `skills/security-audit` **Full audit mode** only when the user requests a full repository security audit or pen-test report).

## Tip: Isolate Reviewer Context When Possible

If your harness supports subagents, dispatch a fresh read-only review subagent handed **only** the plan/requirements, `docs/clean-code-guidelines.md`, and `git diff` (never your noisy session history). Otherwise, perform a structured self-review directly against `git diff`.

## Part A: Multi-Axis Diff Audit Checklist

Inspect `git status` and the full `git diff` (plus connected callers, not only changed lines) across five axes:

### 1. Plan & Scope Fidelity
- Does the diff implement every requirement and `GRILL` edge-case mitigation from the plan?
- Are there any out-of-scope edits, untouched-file formatting diffs, left-over debug logs, or speculative YAGNI abstractions?

### 2. Architecture & Feature-Flag Integrity
- Do controllers/UI components stay strictly inside their layer (all HTTP via `lib/api-client.ts`, all DB/vendor calls inside `services/` and `integrations/`)?
- Are server-only dependencies kept out of client bundles?
- If behind a feature flag, does disabling the flag unmount routes cleanly (`404`) and leave core flows unaffected?

### 3. Logic, Concurrency & Data Safety
- Are concurrent writes protected against TOCTOU races by DB `UNIQUE` constraints + `409` handling or CAS `updateMany` transactions?
- Are state transitions valid and terminal states sticky?
- Are money calculations integer-only? Does search/filter reset pagination `page` to `1` and clamp `limit` (`1..100`)?
- Are errors typed (`instanceof` / stable `code` enums) instead of string-matched?

### 4. Security & OWASP Gate
- **Auth & RBAC:** Every protected route enforces authentication, role authorization, and resource ownership server-side. Admin actions never clobber caller session cookies.
- **Input & Injection:** All body/query/param inputs validated via schema; parameterized SQL/ORM only; user HTML/LaTeX sanitized; state-changing endpoints protected by CORS/CSRF origin rules and rate limits.
- **Zero Leaks:** Serializers and logs never expose secrets, tokens, password hashes, pre-submission answer keys, PII, or stack traces.
- **AI Safety (If Applicable):** Untrusted text/tool outputs isolated as data (nonce-delimited), outputs schema-validated (reject on scale mismatch), mutating tools approval-gated + audited, loops/budgets bounded.

### 5. Test Quality Audit
- Do tests assert real behavior and edge/error codes (`400`, `401`, `403`, `409`), rather than tautological mocks?
- Confirm zero existing tests were deleted, `.skip`ped, or weakened.

## Severity Triage

Classify every finding explicitly:
- **Critical (Must fix immediately):** Security hole, data loss/corruption, broken auth/RBAC, secret/answer leak, race condition, broken build/contract.
- **Important (Must fix before `VERIFY` / merge):** Layer violation, missing edge-case validation, unhandled error path, missing regression test, scope creep.
- **Minor (Optional / Note only):** Small naming or readability polish.

## Part B: Receiving Review Feedback (Anti-Sycophancy Protocol)

When receiving review comments from a human or subagent:
1. **Forbidden Performative Phrases:** Never reply with *"You're absolutely right!"*, *"Great point!"*, or *"Thanks for catching that!"*.
2. **Verify Before Implementing:** Check every suggestion against actual codebase constraints, backwards compatibility, and YAGNI.
3. **Push Back With Evidence When Wrong:** If a suggestion breaks an invariant, adds unused YAGNI bloat, or misreads the stack, reply concisely with file/line/test evidence and ask the human partner if architectural.
4. **Fix Sequentially:** Clarify any ambiguous items *before* partial edits, then apply valid fixes one by one (`Critical -> Important`), verifying each.

## Exit Criteria

- [ ] Full `git diff` audited across all 5 axes.
- [ ] Zero `Critical` and zero `Important` findings remain open -> hand off to `verify-before-completion`.
