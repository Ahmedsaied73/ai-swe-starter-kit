---
name: plan-and-groom
description: "Step 3 of the SWE pipeline. Use after research and grilling are approved on multi-step or architectural tasks to generate a zero-placeholder PRD, exact file map, API/error contract, and bite-sized groomed tasks."
---

# Plan & Groom — Zero-Placeholder Implementation Planning

Translate an approved, grilled design into a deterministic execution plan that an engineer or fresh subagent can execute sequentially without guessing. Harmonizes `obra/superpowers` (`writing-plans`) with `surgical-engineering` goal verification.

## When to Trigger

- Mandatory as **Step 3 (`PLAN`)** for `Architectural` tasks and any multi-file feature or refactor (> 3 files or multiple layers).
- Optional for tiny `Bounded` tasks whose entire file map and test check already fit in 5 lines of approved chat design.

## Non-Negotiable Rule: Zero Placeholders

The following strings are **plan defects** and must never appear in a saved plan:
- `TODO`, `TBD`, `"implement later"`, `"fill in details"`
- `"Add appropriate error handling"` or `"validate inputs"` (specify the exact schema constraints, status codes, and error `code` enums)
- `"Write tests for the above"` (specify the exact test file, test cases, inputs, and expected assertions)
- `"Update callers as needed"` (list every caller file path explicitly)

## Step-by-Step Planning Procedure

### 1. Scope Decomposition Check
If the spec spans multiple independent subsystems (e.g., billing + notifications + admin UI), split into separate sequentially shippable plans. Every plan must leave the repository green and deployable on its own.

### 2. Lock the Exact File Map & Off-Limits List
Using `templates/prd-and-plan.md`, table every file to `Create`, `Modify`, or `Test` with its single responsibility, plus an explicit **Off-Limits / Do Not Touch** list for adjacent WIP files.

### 3. Lock Interfaces & Error Contracts
Document exact TypeScript/schema types, service signatures, HTTP routes, auth middlewares, and machine-readable error `code` strings so frontend, backend, and test tasks never drift on naming.

### 4. Groom Bite-Sized Tasks (2–5 Minutes Per Step)
Right-size each task to the smallest independently testable unit:
- List exact `Files` (`Create / Modify / Test`).
- Declare `Consumes` (signatures from existing code or earlier tasks) and `Produces` (exact exports later tasks rely on).
- Write Red-Green verification steps:
  1. Write failing test for the exact behavior/edge case.
  2. Run exact test command and confirm expected failure (`Red`).
  3. Write minimal production code satisfying the contract.
  4. Run exact test + lint command and confirm `0` failures (`Green`).

### 5. Self-Audit the Plan Before Hand-Off
Run a 3-point inline check on your written plan:
1. **100% Spec Coverage:** Every locked requirement and `GRILL` mitigation maps to a numbered task.
2. **Placeholder Scan:** Zero vague hand-waves or missing file paths.
3. **Signature Consistency:** Function names, prop names, and error codes in Task `N` match Task `1` character-for-character.

## Exit Criteria

- [ ] Plan saved (e.g., `plans/<feature-name>-plan.md` using `templates/prd-and-plan.md`) and self-audited.
- [ ] Human partner confirms readiness to execute -> hand off to `implement-task`.
