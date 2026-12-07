# Testing, Debugging & Browser Verification Guide

> **The Iron Law:** `NO COMPLETION CLAIMS WITHOUT FRESH VERIFICATION EVIDENCE.`
> Passing lint does not mean the build compiles. A passing build does not mean tests pass. Passing unit tests do not prove the UI renders without runtime errors.

---

## 1. The 3-Layer Verification Pyramid

Run verification layers from fastest to most realistic **after** your final code edit:

```text
                    /\
                   /  \       Layer 3: Real Browser / E2E (Playwright)
                  / UI \      Required when UI, routes, forms, or auth flows change
                 /------\
                /        \    Layer 2: Automated Unit, Contract & Integration Tests
               /  TESTS   \   Required for services, APIs, gates, state machines, AI tools
              /------------\
             /              \ Layer 1: Static Gates (Lint + Typecheck + Production Build)
            /  STATIC GATES  \ Required on EVERY code change (ignoreDuringBuilds: false)
           /------------------\
```

### Layer 1: Static Gates (Always Mandatory)
- **Lint (`[REPLACE: npm run lint]`):** Zero errors, zero newly introduced warnings.
- **Typecheck & Production Build (`[REPLACE: npm run build]`):** Confirms full compilation, strict TypeScript contracts, bundle boundary rules (no server-only modules leaked into client bundles), and production environment guards.

### Layer 2: Automated Unit, Contract & Integration Tests
- **Structure:** Follow Arrange-Act-Assert (AAA) with behavior-driven test names (`test('returns 409 when concurrent checkout already exists for user and item')`).
- **Self-Hosting API Integration Suites:** Prefer integration tests that boot the real HTTP app on an isolated ephemeral port, wait for `/health`, exercise real middleware + validation + database constraints, and leave net-zero state on teardown.
- **High-Value Targets to Pin:**
  - Authorization & access gates (401 unauthenticated, 403 wrong role/locked gate, 404 unmounted disabled feature).
  - Serializer non-leakage (`expect(res.body.data).not.toHaveProperty('passwordHash')`).
  - State-machine transitions & sticky terminal states (`COMPLETED` ignores late `FAILED` webhook).
  - Concurrency / idempotency races (`Promise.all` duplicate submissions -> one succeeds, one returns 409 or idempotent replay).
  - Symmetrical frontend/backend parser & validator fixture suites (shared JSON fixture file tested on both sides).

### Layer 3: Real Browser Verification (`playwright-cli` / Playwright Scripts)

Use the decision matrix below to decide whether browser verification is required:

| Change Type | Playwright Browser Check? | Why |
| :--- | :---: | :--- |
| New page, component, modal, or visual styling/layout change | **MANDATORY** | Catches hydration mismatches, broken CSS/RTL layout, missing assets, and runtime console errors. |
| Client routing, navigation guards, or layout role redirects | **MANDATORY** | Middleware/cookie UX redirects only surface in a real browser session. |
| Form validation, submission, or multi-step interactive flow | **MANDATORY** | Verifies real payload serialization, error states, and network responses. |
| Auth login/logout/refresh cookie flow or CORS/CSRF changes | **MANDATORY** | `HttpOnly` / `SameSite` cookie and `Origin` header behavior requires a real browser context. |
| Pure backend service/job/DB logic with full integration tests | **Optional (Skip)** | Covered faster and more deterministically by Layer 2 HTTP/DB integration tests. |
| Type-only definitions, docs, or internal comments | **Skip** | Verified by Layer 1 compiler/typecheck. |

---

## 2. Playwright Browser Verification (`skills/playwright-skill` & `playwright-cli`)

When Layer 3 applies, verify against a running local dev server (`[REPLACE: http://localhost:3000]`) using either the bundled **`skills/playwright-skill`** runner (auto-detects local dev servers, runs reusable scripts, captures responsive screenshots) or **`npx playwright cli`** (interactive ref snapshots):

### Option A: Bundled `skills/playwright-skill` (Scripted Flows & Auto Server Detection)
```bash
# One-time setup inside skills/playwright-skill (or .agents/skills/playwright-skill)
cd .agents/skills/playwright-skill && npm run setup && cd -

# Detect running localhost dev servers automatically
node -e "require('./.agents/skills/playwright-skill/lib/helpers').detectDevServers().then(s => console.log(JSON.stringify(s)))"

# Execute an inline or file-based browser verification check
node ./.agents/skills/playwright-skill/run.js -e "
  const browser = await helpers.launchBrowser('chromium');
  try {
    const context = await helpers.createContext(browser);
    const page = await context.newPage();
    page.on('pageerror', err => { throw err; });
    await page.goto('http://localhost:3000');
    console.log('Loaded:', await page.title());
    await helpers.takeScreenshot(page, 'verify-flow');
  } finally {
    await browser.close();
  }
"
```

### Option B: Interactive `playwright-cli` (DOM Snapshot & Console Inspection)
```bash
# 1. Open the target route in a real browser context
npx playwright cli open http://localhost:3000

# 2. Inspect the accessibility/DOM snapshot and element refs
npx playwright cli snapshot

# 3. Exercise the real user flow (fill inputs, click actions, test edge states)
npx playwright cli fill e4 "test-user@example.com"
npx playwright cli click e7

# 4. Inspect browser console for uncaught exceptions, React hydration errors, or failed 4xx/5xx requests
npx playwright cli console

# 5. Capture visual proof when layout/UI changed, then close cleanly
npx playwright cli screenshot --filename=verify-flow.png
npx playwright cli close
```

**Pass Criteria for Browser Checks:**
1. Expected DOM state / navigation reached and observed in snapshot or screenshot.
2. Zero uncaught runtime errors or hydration warnings in `console`.
3. Network mutations return expected status codes and persist across `reload`.

---

## 3. Non-Negotiable Testing Integrity Rules ("No Fake Green")

1. **Never weaken a test to make CI green:** Deleting assertions, changing expected `403` to `200`, adding `.skip`, or mocking out the unit under test is an immediate review rejection.
2. **Verify Red-Green on bug fixes:** Write an automated regression test that reproduces the bug, run it and **watch it fail for the expected reason (Red)**, apply the minimal root-cause fix, and watch it pass (**Green**). A regression test you never saw fail proves nothing.
3. **Re-run after the final edit:** Even a "harmless" rename or comment tweak invalidates prior test runs. Always execute Layer 1 + Layer 2 after the last byte changed.

---

## 4. Systematic 4-Phase Debugging Protocol

When any test, build, or runtime flow fails, **never guess-and-patch**. Execute in order:

1. **Phase 1 — Root Cause Investigation:** Read the complete error message and stack trace. Reproduce consistently. Check `git diff` and environment variables first (missing/unmounted feature env vars often masquerade as code bugs). Add boundary logs across multi-component hops (`UI -> API -> Service -> DB`) to pinpoint the exact failing boundary.
2. **Phase 2 — Pattern Comparison:** Compare the broken path line-by-line against a working analogous endpoint/component in the same repo. List every difference.
3. **Phase 3 — Single Hypothesis Test:** State one explicit hypothesis (*"X fails because Y passes string ID instead of number"*), test it with the smallest diagnostic check, and revert immediately if disproven.
4. **Phase 4 — Root-Cause Fix & Regression Pin:** Fix the bug at its source (not a downstream symptom guard), grep all callers of the touched symbol, add a Red-Green regression test, and if an agent caused the same class of mistake twice, add a guardrail bullet to `AGENTS.md`.
