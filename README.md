# Production AI-Assisted SWE Starter Kit

**Curated by [Ahmed O. Saied](https://www.linkedin.com/in/theahmedsaied/)** · [GitHub (@Ahmedsaied73)](https://github.com/Ahmedsaied73) · [LinkedIn](https://www.linkedin.com/in/theahmedsaied/) · [How & When to Use Every File (`HOW-TO-USE.md`)](./HOW-TO-USE.md)

> **Philosophy (5 Lines)**
> 1. Code is the tool; software engineering is your job.
> 2. Unconstrained AI guesses requirements, bloats diffs, and reinvents battle-tested libraries.
> 3. High-velocity AI engineering requires written context first, enforced rules second, and fresh execution evidence always.
> 4. Community skill packs accelerate delivery only when routed through one conflict-free precedence map.
> 5. AI can draft the implementation, but a human engineer owns every line merged to production.

---

## System Overview: 4 Stages & The 6-Step Daily Loop

```text
================================================================================
STAGE 01: PLANNING & CONTEXT (Markdown First)
  docs/architecture.md  |  docs/clean-code-guidelines.md
  docs/ai-engineering-guidelines.md  |  docs/testing-and-verification.md
  templates/{research,hld-lld,prd-and-plan}.md
================================================================================
                                      |
                                      v
================================================================================
STAGE 02: RULES & SKILLS (Write Once, Enforce Daily)
  AGENTS.md (Master Guardrails + Skill Routing)  <--  CLAUDE.md (Thin Pointer)
  skills/* (10 Bundled & Harmonized Workflow, Audit, YAGNI & Playwright Skills)
================================================================================
                                      |
                                      v
================================================================================
STAGE 03: DAILY FEATURE PIPELINE (Mandatory Per Task)

  +----------+    +-------+    +------+    +-------+    +--------+    +--------+
  | RESEARCH | -> | GRILL | -> | PLAN | -> | BUILD | -> | REVIEW | -> | VERIFY |
  +----------+    +-------+    +------+    +-------+    +--------+    +--------+
       ^                                       ^
       |____ Fast-path to BUILD ONLY for ______|
             1-line fixes or literal typos
================================================================================
                                      |
                                      v
================================================================================
STAGE 04: HUMAN OWNERSHIP ("You Own It" Pre-Merge Gate)
  templates/pre-merge-checklist.md
  Line-by-line comprehension | Zero custom bloat | Fresh test/browser evidence
================================================================================
```

### What Happens in Each Daily Pipeline Step

1. **`RESEARCH`** (`skills/research-and-brainstorm/SKILL.md`): Classify scope (`Spike | Bounded | Architectural`), inspect existing repo helpers, evaluate proven libraries vs. custom code, and map blast radius. Hard stop for human design approval.
2. **`GRILL`** (`skills/grill-me/SKILL.md` / `/grill-me`): Walk the design decision tree one branch at a time—interrogating assumptions, module boundaries, state transitions, race conditions (TOCTOU), auth/serializer leaks, and failure modes *before* locking the plan.
3. **`PLAN`** (`skills/plan-and-groom/SKILL.md`): Produce a zero-placeholder PRD, API/error-code contract, exact file map (`Create / Modify / Test`), and 2–5 minute tasks with explicit verification commands.
4. **`BUILD`** (`skills/implement-task/SKILL.md` + `skills/ponytail/SKILL.md`): Execute sequentially with strict scope, library/helper reuse, `ponytail` minimal-diff YAGNI discipline, clean code standards, and modular feature-flag isolation.
5. **`REVIEW`** (`skills/code-review-and-security/SKILL.md` + `skills/security-audit/SKILL.md`): Audit the git diff against the plan, architectural boundaries, and OWASP trust boundaries—with zero performative agreement. Escalate to Cloudflare's full 6-phase `security-audit` workflow on explicit repo/release audits.
6. **`VERIFY`** (`skills/verify-before-completion/SKILL.md` + `skills/playwright-skill/SKILL.md`): Run fresh static gates (`lint`, `typecheck`, `build`), automated unit/integration suites, and Playwright browser checks (when UI/routing/forms/auth change). Report raw output before claiming completion.

---

## Kit Directory Layout

```text
ai-swe-starter-kit/
├── README.md                                 # Quick-start, skill ecosystem map & scorecard
├── HOW-TO-USE.md                             # Scenario matrix + how & when to use every file/skill
├── setup.mjs                                 # Zero-dependency cross-platform installer CLI
├── AGENTS.md                                 # Master AI rules, guardrails & skill routing
├── CLAUDE.md                                 # Thin pointer for Claude Code compatibility
├── LICENSE                                   # MIT License + bundled upstream skill notices
├── docs/
│   ├── architecture.md                       # Layered boundaries, deep modules, feature flags & ADR
│   ├── clean-code-guidelines.md              # Naming, immutability, typed errors, security & DB safety
│   ├── ai-engineering-guidelines.md          # State graphs, grounding, tool safety, evals & cost caps
│   └── testing-and-verification.md           # Static gates, integration tests & Playwright UI matrix
├── templates/
│   ├── research.md                           # Stage 01: Problem framing, library eval & blast radius
│   ├── hld-lld.md                            # Stage 01: Architecture, state machines & failure modes
│   ├── prd-and-plan.md                       # Stage 01: File map, API contract & bite-sized task plan
│   └── pre-merge-checklist.md                # Stage 04: "You Own It" pre-merge engineering gate
└── skills/                                   # 10 Ready-to-Use, Harmonized Skills
    ├── swe-workflow/SKILL.md                 # Master 6-step pipeline orchestrator
    ├── research-and-brainstorm/SKILL.md      # Step 1: Scope classification, lib check & design gate
    ├── grill-me/SKILL.md                     # Step 2 (/grill-me): Decision-tree & 6-axis stress test
    ├── plan-and-groom/SKILL.md               # Step 3: Zero-placeholder implementation plan generator
    ├── implement-task/SKILL.md               # Step 4: Scoped execution, clean code & 4-phase debug
    ├── ponytail/SKILL.md                     # Cross-cutting (/ponytail): 7-rung YAGNI & minimal-diff mode
    ├── code-review-and-security/SKILL.md     # Step 5: Daily PR diff, architecture & OWASP review
    ├── security-audit/                       # Bundled Cloudflare 6-phase zero-false-positive auditor
    │   ├── SKILL.md                          # Guidance mode (PRs) + Full 6-phase audit mode
    │   └── *.md / report-schema.json / *.cjs # Domain attack playbooks & schema validators
    ├── verify-before-completion/SKILL.md     # Step 6: Evidence-first static, test & Playwright gate
    └── playwright-skill/                     # Bundled Playwright runner (/playwright-skill)
        ├── SKILL.md                          # Browser automation & UI verification guide
        ├── run.js / package.json             # Standalone script/inline executor & setup scripts
        └── lib/helpers.js                    # Auto dev-server detection & screenshot helpers
```

---

## Bundled & Optional Community Skills (`skills.sh` / GitHub)

> **Rule of Thumb: Pick ONE owner per concern. Never install 5 overlapping skill packs.**
> Uncurated skill folders cause trigger collisions (two planning skills arguing over file paths, or a generic style skill overriding project architecture). This kit **bundles 10 harmonized skills out of the box** in `./skills/` and maps exact optional slots for upstream community packs.

| Workflow Stage / Concern | Bundled in `./skills/` (Out of the Box) | Compatible Upstream Pack (Optional Add-On) | Upstream Install / Update Command | How `AGENTS.md` Prevents Conflicts |
| :--- | :--- | :--- | :--- | :--- |
| **Orchestration & Process Discipline** | `skills/swe-workflow` | `obra/superpowers` (`using-superpowers`, `systematic-debugging`, `using-git-worktrees`) | `npx skills add obra/superpowers` | `AGENTS.md` pins the 6-step sequence (`RESEARCH -> GRILL -> PLAN -> BUILD -> REVIEW -> VERIFY`) and routes plan/spec paths cleanly. |
| **Minimal-Diff & YAGNI Discipline** | `skills/ponytail` (`/ponytail lite\|full\|ultra`) | — *(Bundled)* | *(Included in `./skills/ponytail`)* | Modifies *how little new code is written* (7-rung reuse ladder), while never skipping Step 6 repo tests/builds. |
| **Research & Brainstorming** | `skills/research-and-brainstorm` | `obra/superpowers` (`brainstorming`) | *(Included in `obra/superpowers`)* | Enforces mandatory **Library-First evaluation** before design approval. |
| **Pre-Coding Stress Test (`GRILL`)** | `skills/grill-me` (`/grill-me`) | `mattpocock/skills` (`grill-me`, `improve-codebase-architecture`) | `npx skills add mattpocock/skills` | Walks the design decision tree *after* research and *before* task planning so flaws are fixed at zero code cost. |
| **Clean Code & API Standards** | `skills/implement-task` + `skills/code-review-and-security` | `affaan-m/everything-claude-code` (`coding-standards`, `backend-patterns`, `frontend-patterns`, `api-design`) | `npx skills add affaan-m/everything-claude-code` | Upstream skills act strictly as **domain reference checklists** during `BUILD` and `REVIEW`. |
| **Security Review & Deep Audits** | `skills/code-review-and-security` + `skills/security-audit` | `cloudflare/security-audit-skill` | `npx skills add https://github.com/cloudflare/security-audit-skill --skill security-audit` | Daily PRs run `code-review-and-security` (using `security-audit` in **Guidance mode**); **Full 6-phase audit mode** runs only on explicit repo/pen-test audits. |
| **Framework Performance (React / Next.js)** | `docs/clean-code-guidelines.md` | `vercel-labs/agent-skills` (`react-best-practices`, `web-design-guidelines`) | `npx skills add vercel-labs/agent-skills` | Scoped strictly to React/Next.js repos during `BUILD`/`REVIEW` (waterfalls, bundle hygiene, a11y). |
| **Product / UX Critique (Optional)** | `templates/prd-and-plan.md` | `wondelai/skills` | `npx skills add wondelai/skills` | Invoked only on explicit product-discovery prompts during `RESEARCH`. |
| **Browser & E2E Verification** | `skills/verify-before-completion` + `skills/playwright-skill` | `@playwright/cli` | `npx skills add playwright-cli` | Triggered in Step 6 (`VERIFY`) whenever the UI decision matrix in `docs/testing-and-verification.md` requires browser evidence. |

*(All skills in `./skills/` follow the [Agent Skills Open Specification](https://agentskills.io) / `anthropics/skills` YAML frontmatter format.)*

---

## Cross-Tool Placement Guide

Copy `docs/` and `templates/` to your repository root, then place the rules and skills where your AI coding tool expects them:

| AI Coding Tool | Master Rules File Location | Skills Directory Location | Setup Command / Notes |
| :--- | :--- | :--- | :--- |
| **Claude Code** | `./CLAUDE.md` + `./AGENTS.md` | `./.claude/skills/` | Keep `CLAUDE.md` as the thin `AGENTS.md` pointer so one file governs all tools. Copy `skills/*` into `.claude/skills/`. |
| **Cursor** | `./AGENTS.md` (or `.cursor/rules/agents.mdc`) | `./.cursor/skills/` | Cursor reads root `AGENTS.md` natively. Copy `skills/*` into `.cursor/skills/` (or symlink `.agents/skills`). |
| **GitHub Copilot** | `./.github/copilot-instructions.md` | `./.github/skills/` | Copy `AGENTS.md` to `.github/copilot-instructions.md` and `skills/*` into `.github/skills/`. |
| **OpenAI Codex / OpenCode / Cline** | `./AGENTS.md` | `./.agents/skills/` | Copy `AGENTS.md` to repo root and `skills/*` into `.agents/skills/` (OpenCode also supports `.opencode/skills/`). |

**One-time Playwright runner setup (optional, for `skills/playwright-skill`):**
```bash
cd .agents/skills/playwright-skill && npm run setup
```

---

## 15-Minute Adoption Checklist

> **Fastest Install (10 Seconds):** Run `node setup.mjs /path/to/your-repo` (or `--tool claude|cursor|copilot|codex`). See **[HOW-TO-USE.md](./HOW-TO-USE.md)** for full CLI flags, copy-paste starter prompts, and a breakdown of when to use each doc, template, and skill.

- [ ] **Minute 0–3:** Run `node setup.mjs /path/to/your-repo` (or manually copy `AGENTS.md`, `CLAUDE.md`, `docs/`, `templates/`, and `skills/`).
- [ ] **Minute 3–6:** Verify your tool's skills folder (`.claude/skills/`, `.cursor/skills/`, `.github/skills/`, or `.agents/skills/`) is populated.
- [ ] **Minute 6–10:** Replace every `[REPLACE]` placeholder in `AGENTS.md` and `docs/architecture.md` with your exact stack, port numbers, and `lint` / `typecheck` / `test` / `build` commands.
- [ ] **Minute 10–13:** Verify your static & test commands actually run from the terminal (`npm run lint`, `npm test`, `npm run build` or your language equivalents).
- [ ] **Minute 13–15:** Run your first non-trivial task by telling your agent: *"Follow `AGENTS.md` and `swe-workflow` to research and `/grill-me` on `<feature>` before planning."*

---

## Project Readiness Scorecard (0–8 Points)

Audit any repository against the 4 stages before trusting AI velocity on it:

| Stage | Criterion (1 Point Each) | Score (0–2) |
| :--- | :--- | :---: |
| **Stage 01: Planning & Context** | **1.** `docs/architecture.md` documents real layer boundaries, central HTTP/error patterns, and single sources of truth.<br>**2.** Non-trivial features start from written Markdown (`research.md` / `hld-lld.md` / `prd-and-plan.md`) before code is touched. | `[ ] / 2` |
| **Stage 02: Rules & Skills** | **3.** Root `AGENTS.md` defines exact build/test commands, scope limits, library-first policy, and learned repo gotchas.<br>**4.** Every workflow phase has **one** unambiguous `SKILL.md` owner with zero conflicting duplicate skill packs. | `[ ] / 2` |
| **Stage 03: Daily Pipeline** | **5.** Assumptions, race conditions, and auth/serializer leaks are grilled (`/grill-me`) before tasks are executed.<br>**6.** Completion claims require fresh post-edit command output (`lint` + `build` + `test` + Playwright when UI changes). | `[ ] / 2` |
| **Stage 04: Human Ownership** | **7.** Every PR is checked against `templates/pre-merge-checklist.md`—author understands every function in the diff.<br>**8.** Repeated AI mistakes are permanently encoded into `AGENTS.md` within the same PR. | `[ ] / 2` |

- **7–8 Points:** Production-grade AI engineering loop. Safe for high-velocity shipping.
- **4–6 Points:** Guardrails partially active; expect occasional scope drift or unverified regressions.
- **0–3 Points:** "Vibe coding" zone—stop adding prompts and wire Stages 01–02 first.

---

## Author & License

Created and maintained by **Ahmed O. Saied**
- **LinkedIn:** [linkedin.com/in/theahmedsaied](https://www.linkedin.com/in/theahmedsaied/)
- **GitHub:** [github.com/Ahmedsaied73](https://github.com/Ahmedsaied73)

Released under the [MIT License](./LICENSE). Includes third-party MIT-licensed skills (`cloudflare/security-audit-skill`, `playwright-skill`, and `ponytail`) with original copyright notices preserved.
