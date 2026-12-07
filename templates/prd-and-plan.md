# PRD & Implementation Plan: [Feature Name]

> **Execution Discipline:** Implement sequentially task-by-task using `skills/implement-task/SKILL.md`. Zero placeholders (`TODO`, `TBD`, `"add appropriate error handling"`) are permitted in this file.

- **Goal:** `[One sentence describing the shipped capability]`
- **Design Spec:** `[Link to hld-lld.md or inline summary for Bounded tasks]`
- **Stack & Libraries:** `[Exact existing helpers + approved libraries & versions]`

---

## 1. Global Constraints & Off-Limits Scope
- **Invariants:** `[e.g., All HTTP via lib/api-client.ts; money in whole integer units; zero raw hex colors]`
- **Off-Limits / Do Not Touch:** `[List adjacent WIP files or out-of-scope modules]`

---

## 2. Exact File Map
*Lock decomposition before coding. Every file listed must have one clear responsibility.*

| Action | Exact File Path | Single Responsibility |
| :--- | :--- | :--- |
| `Create` | `[path/to/newFile.ts]` | `[Exact responsibility]` |
| `Modify` | `[path/to/existingFile.ts]` | `[Exact function/lines touched]` |
| `Test` | `[tests/path/to/feature.test.ts]` | `[Unit/integration/contract assertions]` |

---

## 3. Groomed Tasks (2–5 Minutes Per Step, Independently Verifiable)

### Task 1: [Focused Deliverable Name]
- **Files:**
  - Create/Modify: `[exact/path.ts]`
  - Test: `[tests/exact/path.test.ts]`
- **Interfaces:**
  - *Consumes:* `[Exact function/type signatures from existing code]`
  - *Produces:* `[Exact exported signatures later tasks depend on]`
- **Steps:**
  - [ ] **Step 1 (Red):** Write failing test covering `[exact behavior + edge case]`.
  - [ ] **Step 2 (Verify Red):** Run `[exact test command]` and confirm expected failure.
  - [ ] **Step 3 (Green):** Implement minimal production code satisfying the contract.
  - [ ] **Step 4 (Verify Green):** Run `[exact test + lint command]` and confirm 0 failures.

### Task 2: [Focused Deliverable Name]
- **Files:**
  - Modify: `[exact/path.ts]`
  - Test: `[tests/exact/path.test.ts]`
- **Interfaces:**
  - *Consumes:* `[Output of Task 1]`
  - *Produces:* `[Next boundary contract]`
- **Steps:**
  - [ ] **Step 1 (Red):** Write failing test for `[behavior / 403 / 409 / UI state]`.
  - [ ] **Step 2 (Verify Red):** Run `[exact test command]` and confirm failure.
  - [ ] **Step 3 (Green):** Implement minimal code within strict file scope.
  - [ ] **Step 4 (Verify Green):** Run `[exact test + lint command]` and confirm pass.

---

## 4. Final Verification Checklist (Stage 03 Exit Gate)
- [ ] Static gate clean: `[npm run lint && npm run build]` exits `0`
- [ ] Automated test suite clean: `[npm test]` exits `0`
- [ ] Browser check (if UI/routing/forms/auth touched): `npx playwright cli` flow + `console` zero errors
- [ ] Serializer & log audit: zero secrets, tokens, or restricted fields exposed
