# How & When to Use Every File in This Kit

> A practical, day-to-day field manual for setting up the kit and knowing **which file, template, or skill to reach for** in every engineering situation.

---

## 1. Two-Minute Setup

### Option A: Automated Cross-Platform Installer (`setup.mjs`)

Requires only Node.js `>= 18` (zero npm install needed). Works on Windows PowerShell, macOS, and Linux:

```bash
# Clone the starter kit once anywhere on your machine
git clone https://github.com/Ahmedsaied73/ai-swe-starter-kit.git
cd ai-swe-starter-kit

# Preview what will be installed (safe dry-run)
node setup.mjs /path/to/your-project --dry-run

# Install for ALL AI coding tools (Claude Code, Cursor, Copilot, Codex/OpenCode/Cline)
node setup.mjs /path/to/your-project

# Or install ONLY for one specific AI tool:
node setup.mjs /path/to/your-project --tool claude
node setup.mjs /path/to/your-project --tool cursor
node setup.mjs /path/to/your-project --tool copilot
node setup.mjs /path/to/your-project --tool codex
```

- By default, `setup.mjs` **never overwrites** existing files in your project (pass `--force` only when intentionally upgrading kit files).
- After running `setup.mjs`, open your project's `AGENTS.md` and `docs/architecture.md` and fill in the `[REPLACE]` placeholders for your exact `lint`, `test`, `build`, and `dev` commands.

### Option B: Manual Copy-Paste

1. Copy `AGENTS.md`, `CLAUDE.md`, `docs/`, and `templates/` into your repo root.
2. Copy `skills/*` into `.claude/skills/` (Claude Code), `.cursor/skills/` (Cursor), `.github/skills/` (Copilot), or `.agents/skills/` (Codex / OpenCode / Cline).
3. *(Optional, if using scripted browser checks)* Run `npm run setup` inside `.agents/skills/playwright-skill`.

---

## 2. Quick Decision Matrix: "What Do I Use Right Now?"

| Your Situation Today | Files / Skills Used | Copy-Paste Prompt to Start |
| :--- | :--- | :--- |
| **Setting up a repo for the first time** | `AGENTS.md` + `docs/architecture.md` | *"Inspect `package.json` and our folder layout, then fill in every `[REPLACE]` block in `AGENTS.md` and `docs/architecture.md` accurately."* |
| **Fixing a 1-line typo or copy bug** | `AGENTS.md` Fast-Path (`BUILD -> VERIFY`) | *"Fast-path 1-line fix: update `<exact typo>` in `<file>`, then run `verify-before-completion`."* |
| **Checking if an idea or library is feasible** | `research-and-brainstorm` (`Spike` mode) + `templates/research.md` | *"Run a `Spike` using `research-and-brainstorm`: can we use `<library>` for `<goal>`? Do not keep prototype code."* |
| **Small feature or bug in an existing flow (`<= 3` files)** | `swe-workflow` (`Bounded` path: `RESEARCH -> GRILL -> BUILD -> REVIEW -> VERIFY`) | *"Follow `swe-workflow` (Bounded): research existing helpers, `/grill-me` briefly on edge cases, and wait for my approval before coding."* |
| **Major feature, new DB table, payment/auth/AI subsystem** | Full 6-step `swe-workflow` + all 4 `templates/*.md` | *"Follow `swe-workflow` (Architectural) for `<feature>`. Start at Step 1 (`research-and-brainstorm`) using `templates/research.md` and stop for sign-off."* |
| **Stress-testing a half-baked idea or PRD before coding** | `skills/grill-me` (`/grill-me`) + `templates/hld-lld.md` | *"`/grill-me` on this design—walk the decision tree one question at a time and challenge concurrency, auth, failure modes, and YAGNI."* |
| **AI is over-engineering or writing bloated wrappers** | `skills/ponytail` (`/ponytail`) | *"`/ponytail full` — solve `<task>` using the 7-rung reuse ladder with the smallest complete working diff."* |
| **Debugging a mysterious test, build, or prod failure** | `docs/testing-and-verification.md` (§4) + `implement-task` (4-phase debug) | *"Do not guess-and-patch. Run the 4-phase root-cause investigation from `docs/testing-and-verification.md` on `<error>` and report root cause first."* |
| **Reviewing a PR diff before merging** | `code-review-and-security` + `templates/pre-merge-checklist.md` | *"Run `code-review-and-security` on `git diff main...HEAD` and score findings as Critical / Important / Minor."* |
| **Running a full pre-release security / pen-test audit** | `skills/security-audit` (Full 6-phase mode) | *"Run `security-audit` in Full Audit mode (`standard` profile) against this repository and write artifacts to `~/security-audit-runs/`."* |
| **Verifying a UI, form, routing, or login change** | `verify-before-completion` + `playwright-skill` | *"Run `verify-before-completion` including a real browser flow and console error check via `playwright-skill`."* |

---

## 3. File-by-File Guide: Root & `docs/` (Set Up Once, Referenced Always)

These files give your AI agent persistent architectural memory so you stop repeating yourself in chat:

| File | When You Touch It | What the AI Uses It For |
| :--- | :--- | :--- |
| **`AGENTS.md`** | **Day 1** (fill `[REPLACE]` commands) + **any PR where AI repeated a mistake twice** (add 1 bullet to Section 6). | Loaded automatically on **every prompt**. Enforces pipeline order, skill precedence, library-first rule, scope limits, and exact test commands. |
| **`CLAUDE.md`** | **Never edit** after setup. | Routes Claude Code directly to `AGENTS.md` so you maintain one single source of truth across editors. |
| **`docs/architecture.md`** | **Day 1** + whenever you add a major layer, external vendor integration, or feature flag. | Tells the agent where code belongs (`routes -> controllers -> services -> integrations`), how `lib/api-client.ts` works, and how disabled feature flags must unmount cleanly (`404`). Includes an ADR template for major decisions. |
| **`docs/clean-code-guidelines.md`** | Read-only baseline (customize only if your language/framework differs). | Enforced during `BUILD` and `REVIEW`: verb-noun naming, `<= 50`-line functions, early returns, immutability, typed errors (`instanceof`), HttpOnly cookie auth, RBAC, CORS/CSRF, TOCTOU DB constraints, and integer money rules. |
| **`docs/ai-engineering-guidelines.md`** | Read whenever your app builds **LLM features, RAG, background AI workers, or tool-calling agents**. | Prevents runaway token bills, black-box loops, and prompt injection: deterministic fast-paths, explicit state machines, nonce-delimited untrusted data, reject-not-clamp schema checks, intent-gated tool binding, and eval gates. |
| **`docs/testing-and-verification.md`** | Day 1 (confirm test commands) + referenced on **every Step 6 (`VERIFY`)**. | Defines the 3-layer verification pyramid (`lint`/`build` -> integration tests -> Playwright browser matrix), the Red-Green bug-fix rule, and the 4-phase root-cause debugging loop. |

---

## 4. Template-by-Template Guide: `templates/` (Used Per Feature)

You do **not** fill out all 4 templates for a 10-line bug fix. Scale paperwork to risk:

| Template | When to Copy & Fill It | When to Skip It | Where to Save It in Your Repo |
| :--- | :--- | :--- | :--- |
| **`templates/research.md`** | New subsystem, unfamiliar domain, or evaluating third-party libraries vs. custom code (`Spike` & `Architectural` tasks). | `Trivial` 1-liners; `Bounded` tasks where a 4-line chat summary suffices. | `plans/<feature>-research.md` (or `tasks/`) |
| **`templates/hld-lld.md`** | Schema migrations, state machines (payments, media, async jobs), auth/RBAC changes, or external webhooks. Filled during `/grill-me`. | Pure UI styling or stateless 1-file tweaks. | `plans/<feature>-design.md` |
| **`templates/prd-and-plan.md`** | Any multi-file task (`> 3` files) or `Architectural` feature before writing code. Locks the exact file map, API error codes, and 2–5 min Red-Green tasks. | Single-file `Bounded` tasks already approved in chat. | `plans/<feature>-plan.md` |
| **`templates/pre-merge-checklist.md`** | **Every non-trivial PR** right before merging to `main` (Stage 04 Human Gate). | Typo/doc-only commits. | Paste into your GitHub Pull Request description (`.github/pull_request_template.md`). |

> **Pro Tip:** Copy `templates/pre-merge-checklist.md` directly to `.github/pull_request_template.md` in your repo so every PR enforces Stage 04 ownership automatically.

---

## 5. Skill-by-Skill Guide: `skills/` (The 10 Bundled Agent Skills)

### A. The 6 Core Daily Pipeline Skills (Run Automatically in Order)

1. **`swe-workflow`** — *The Conductor.*
   - **When:** Start of any non-trivial feature, bug fix, or refactor.
   - **How:** Classifies scope (`Trivial Fast-Path | Spike | Bounded | Architectural`) and marches the agent through Steps 1 -> 6 without skipping approval or verification gates.
2. **`research-and-brainstorm`** — *Step 1 (`RESEARCH`).*
   - **When:** Before designing or writing code.
   - **How:** Scans your repo for existing helpers first, evaluates installed/proven libraries second (stopping 3,000-line custom rewrites), maps blast radius, proposes 2–3 approaches, and **stops for your "yes"**.
3. **`grill-me`** (`/grill-me`) — *Step 2 (`GRILL`) & Standalone Design Stress-Test.*
   - **When:** After initial research/design (or anytime you have a rough idea/PRD and want flaws exposed early).
   - **How:** Walks down the decision tree **one high-leverage question at a time**, checking module depth, TOCTOU race conditions, sticky state transitions, session/serializer leaks, external outages, and YAGNI cuts.
4. **`plan-and-groom`** — *Step 3 (`PLAN`).*
   - **When:** Multi-file or architectural tasks after `/grill-me` decisions are locked.
   - **How:** Produces a zero-placeholder execution plan (`TODO` and `"add appropriate error handling"` are banned) with exact file paths, `Consumes / Produces` signatures, and Red-Green test steps.
5. **`implement-task`** — *Step 4 (`BUILD`).*
   - **When:** Executing an approved plan or 1-line fast-path fix.
   - **How:** Works one task at a time inside strict file boundaries (zero drive-by refactors), enforces `docs/clean-code-guidelines.md`, and triggers 4-phase root-cause debugging if a test fails.
6. **`verify-before-completion`** — *Step 6 (`VERIFY`).*
   - **When:** After final edits, before saying "done", committing, or opening a PR.
   - **How:** Runs fresh `lint`, `build`, and automated `test` commands (plus `playwright-skill` when UI/auth/forms/routing changed) and reports raw exit codes and pass counts.

### B. The 4 Specialist & Modifier Skills (Run on Demand or at Specific Steps)

7. **`ponytail`** (`/ponytail [lite|full|ultra]`) — *Minimal-Diff & YAGNI Enforcer.*
   - **When:** Turn on whenever an AI agent starts over-engineering, adding unnecessary abstractions/wrappers, or writing verbose prose—or keep `/ponytail full` active all session for lean surgical diffs.
   - **How:** Enforces the 7-rung reuse ladder (*Need to exist? -> Already in repo? -> Stdlib? -> Native platform feature? -> Installed dependency? -> One line? -> Minimum working code*). Turn off anytime with `"normal mode"`.
8. **`code-review-and-security`** — *Step 5 (`REVIEW`) Daily PR Auditor.*
   - **When:** After `BUILD` completes on every feature/fix, or when reviewing a teammate's PR diff.
   - **How:** Audits `git diff` across 5 axes (plan fidelity, layer boundaries, concurrency/state logic, OWASP/auth/serializer leaks, test quality), ranks findings (`Critical / Important / Minor`), and bans sycophantic *"You're absolutely right!"* responses during review discussions.
9. **`security-audit`** (Cloudflare's Zero-False-Positive Auditor) — *Two Distinct Modes:*
   - **Mode 1 — Guidance Mode (Daily Use):** Consulted automatically during `/grill-me` and `code-review-and-security` using its domain playbooks (`WEB-PROTOCOL-AND-AUTH.md`, `AI-AND-LLM.md`, `CLIENT-SIDE.md`, `CLOUD-AND-DEPLOYMENT.md`, `DATA-ISOLATION-AND-LIFECYCLE.md`, `SUPPLY-CHAIN-AND-RELEASE.md`) without creating audit folders.
   - **Mode 2 — Full 6-Phase Audit Mode (Milestone / Pre-Release Use):** Invoke explicitly (*"Run `security-audit` in Full Audit mode (`quick | standard | deep`)"*) before major launches or security reviews. Orchestrates reconnaissance, `coverage-ledger.json`, isolated hunter subagents, independent skeptical verifier subagents that try to *disprove* weak claims, JSON schema validation (`validate-findings.cjs`), and `REPORT.md`.
10. **`playwright-skill`** (`/playwright-skill`) — *Real Browser Automation & UI Verifier.*
    - **When:** Automatically during Step 6 (`VERIFY`) whenever UI components, CSS/layout, routing, forms, or browser cookie auth flows change—or standalone whenever you want to automate/debug a live localhost page.
    - **How:** Auto-detects running localhost dev servers (`detectDevServers()`), runs visible or headless Chromium/Firefox/WebKit scripts via `node run.js`, inspects console/page errors, tests responsive desktop/mobile viewports, and captures screenshots.

---

## 6. End-to-End Walkthrough: What a Real Feature Session Looks Like

Suppose you want to add **one-time promo code redemption** to your web app:

1. **You prompt:**
   > *"Use `swe-workflow` and `/ponytail full` to add promo code redemption at checkout."*
2. **Step 1 (`research-and-brainstorm`):** Agent checks your repo, sees `services/checkoutService.ts` and `lib/api-client.ts` already exist, classifies the task as `Architectural` (new DB column/constraint + money discount rules), proposes an integer-discount approach, and stops for approval.
3. **Step 2 (`grill-me`):** Agent asks 3 crisp one-at-a-time questions:
   - *Race condition:* What if two tabs redeem the last single-use code simultaneously? -> Lock ruling: atomic CAS `updateMany` (`usedCount < maxUses`) + unique `(userId, promoCodeId)` constraint returning `409 PROMO_ALREADY_USED`.
   - *Money math:* Percentage rounding? -> Lock ruling: `Math.floor` integer minor units only, clamped `>= 0`.
   - *YAGNI cut:* Skip admin bulk-CSV generator for v1.
4. **Step 3 (`plan-and-groom`):** Agent writes `plans/promo-codes-plan.md` with exact file paths, error codes, and 4 Red-Green tasks. You reply: *"Approved, build it."*
5. **Step 4 (`implement-task` + `ponytail`):** Agent executes Tasks 1–4 sequentially with zero unrelated file churn.
6. **Step 5 (`code-review-and-security`):** Agent audits `git diff`, verifies promo codes cannot produce negative checkout totals or leak internal admin notes in the public serializer.
7. **Step 6 (`verify-before-completion` + `playwright-skill`):** Agent runs `npm run lint`, `npm run build`, `npm test` (including a concurrent `Promise.all` double-redemption test), opens the checkout form in Chromium via `playwright-skill`, applies a valid and expired code, confirms `0` browser console errors, and hands you the verification output.
8. **Stage 04 (`templates/pre-merge-checklist.md`):** You read the compact diff in 4 minutes, check off `pre-merge-checklist.md`, and merge with confidence.
