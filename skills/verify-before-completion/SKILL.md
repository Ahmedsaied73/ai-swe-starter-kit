---
name: verify-before-completion
description: "Step 6 of the SWE pipeline. Mandatory final gate before claiming any task is complete, fixed, or passing, or before committing/opening a PR—requires fresh post-edit lint, build, automated test, and Playwright UI verification output."
---

# Verify Before Completion — Evidence Before Claims

Enforce fresh, observable verification evidence after the final edit. Harmonizes `obra/superpowers` (`verification-before-completion`) with the 3-layer verification pyramid, bundled `skills/playwright-skill` (`run.js` + `detectDevServers()`), and `playwright-cli` browser checks in `docs/testing-and-verification.md`.

## The Iron Law

```text
NO COMPLETION CLAIMS, COMMITS, OR PRs WITHOUT FRESH POST-EDIT VERIFICATION OUTPUT.
```

- Confidence is not evidence.
- A run from *before* your last "minor tweak" is stale and invalid.
- Words like *"should work now"*, *"looks good"*, or *"ready to merge"* without command output in the current turn violate this rule.

## Mandatory 5-Step Gate Procedure

Execute in strict order **after** all `BUILD` and `REVIEW` edits are finished:

### 1. Run Layer 1 Static Gates (Always Required)
Execute the project's configured commands from `AGENTS.md`:
- Lint (`npm run lint` or stack equivalent) -> confirm `0` errors.
- Typecheck & Production Build (`npm run build` / `npm run typecheck`) -> confirm exit code `0`.

### 2. Run Layer 2 Automated Tests (Required When Configured / Logic Touched)
- Run the relevant unit, contract, and integration test suites (`npm test`).
- For bug fixes, verify the regression test followed a genuine **Red -> Green** cycle (failed before the fix, passes now).
- For AI/LLM prompt or tool changes, run the tool-surface contract test and eval/smoke script (`npm run eval:ai` / `npm run smoke:agent` if present).
- Read the **complete** summary output: exit code `0`, `0` failed, `0` newly skipped.

### 3. Check the Layer 3 Browser Verification Matrix
Consult `docs/testing-and-verification.md` Section 1:
- **Run Playwright (`npx playwright cli` or Playwright test script)** if the diff touches **any**:
  - Page, component, modal, CSS/theme, or RTL/responsive layout
  - Client routing, layout role guard, or redirect middleware
  - Form validation or interactive submission flow
  - Browser auth cookie login/logout/refresh or CORS/CSRF behavior
- **Verify in browser:**
  1. Open the live local route (`npx playwright cli open <url>`).
  2. Exercise the happy path + modified error/edge state (`snapshot`, `fill`, `click`).
  3. Run `npx playwright cli console` -> confirm **zero** uncaught runtime errors or hydration warnings.
  4. Capture screenshot if visual layout changed, then `npx playwright cli close`.
- **If Layer 3 is skipped** (pure backend service with full integration tests, or docs/types only), state the exact skip reason in 1 line.

### 4. Final `git status` & Secret Check
- Run `git status` and `git diff --stat` to confirm zero untracked scratch/screenshot artifacts, zero `.env` modifications staged, and strict adherence to the planned file map.

### 5. Report Concise Evidence Summary
Present the factual verification ledger to your human partner (paired with `templates/pre-merge-checklist.md` for Stage 04 review):
- **Static Gates:** Exact commands run + exit status
- **Automated Tests:** Exact suite run + pass/total count
- **Browser Check:** Executed flows + console status (or explicit non-UI skip reason)
- **Skipped / Residual Risks:** 1–2 honest lines naming anything not verified (e.g., external production webhook)

## Exit Criteria

- [ ] All applicable layers (Static + Automated Tests + Playwright UI) executed *after* the final edit with exit code `0`.
- [ ] Factual evidence reported -> ready for Stage 04 Human Pre-Merge Gate (`templates/pre-merge-checklist.md`).
