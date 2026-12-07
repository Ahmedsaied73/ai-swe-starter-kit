---
name: implement-task
description: "Step 4 of the SWE pipeline. Use when executing an approved plan or trivial fast-path fix—enforces strict file scope, library reuse, clean code standards, feature-flag isolation, and 4-phase root-cause debugging."
---

# Implement Task — Surgical, Scoped Execution

Execute approved tasks sequentially with minimal diff footprint, strict architectural boundaries, and root-cause debugging discipline. Harmonizes `affaan-m/everything-claude-code` (`coding-standards`, `frontend-patterns`, `backend-patterns`), `ponytail`, `surgical-engineering`, and `obra/superpowers` (`systematic-debugging`).

## Pre-Flight Check

Before editing the first file:
1. Confirm an approved design/plan exists (unless the task qualifies for the `AGENTS.md` 1-line/typo Fast-Path).
2. Review `docs/clean-code-guidelines.md` and `docs/architecture.md` (plus `docs/ai-engineering-guidelines.md` if touching AI/LLM code).
3. Note the explicit **Off-Limits** files from the plan.

## Execution Rules (During `BUILD`)

### 1. Sequential Task Loop
Work one task at a time:
1. Write or update the targeted test first where applicable (`Red`).
2. Write the **smallest complete production diff** that satisfies the contract (`Green`).
3. Run task-level verification (`lint` / targeted test) before starting the next task.
4. Check off the completed task in the plan/checklist immediately.

### 2. Strict Scope & Zero Drive-By Churn
- Edit **only** files and symbols required by the current task.
- Do not reformat untouched lines, reorder unrelated imports, rename existing variables, or "clean up" adjacent functions.
- Match existing repository conventions (module system, naming, folder layout).
- If you spot an unrelated defect, record a 1-line note under **Discovered Follow-Ups** and do not touch it.

### 3. Reuse & Library Discipline
- Route all client HTTP requests through the central API client (`lib/api-client.ts`) and typed error classes (`lib/errors.ts`).
- Reuse existing service procedures across controllers, background workers, and AI agent tools—never copy-paste business rules.
- Use installed/approved libraries rather than hand-rolling custom parsers, sanitizers, or UI primitives. Never pull server-only packages (`jsdom`, `fs`, `undici`) into client bundles.

### 4. Clean Code & Boundary Standards
- Verb-noun function names, early returns (max 2–3 nesting levels), functions `<= 50` lines, named constants over magic numbers, data-driven lookup maps over giant `if/else` chains.
- Immutability by default (`...spread`, `[...arr].sort()`). Use `Promise.all` for independent async reads.
- Server-side schema validation (clamped pagination, validated IDs), RBAC + ownership checks, DB `UNIQUE` constraint conflict handling (`409`), and zero-leak DTO serializers.
- For optional feature-flagged modules: unmount routers when disabled (`404`), log boot status clearly, and wrap core-to-module hooks in lazy never-throw functions.

## When Blocked or Tests Fail: 4-Phase Root-Cause Debugging

**Iron Law:** Never guess-and-patch, and never weaken a test to get green.
1. **Investigate:** Read full stack trace, check `git diff` and `.env` / feature flags first, and trace data across layer boundaries to locate the exact source line.
2. **Compare:** Diff the broken code path against a working analogous flow in the same repository.
3. **Hypothesize:** Form one specific hypothesis and run one minimal check to confirm or falsify it.
4. **Fix at Source:** Grep all callers of the touched function, fix the root cause once, and pin it with a Red-Green regression test. If 3 consecutive fix attempts fail, **STOP** and escalate findings to your human partner—that signals an architectural mismatch, not a syntax bug.

## Exit Criteria

- [ ] Every task in the approved plan is implemented with zero `TODO` placeholders or orphaned dead code.
- [ ] `git status` / `git diff` contains zero unintended file edits -> hand off to `code-review-and-security`.
