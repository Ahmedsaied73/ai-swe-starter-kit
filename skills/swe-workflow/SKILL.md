---
name: swe-workflow
description: "Master 6-step engineering orchestrator enforcing RESEARCH -> GRILL -> PLAN -> BUILD -> REVIEW -> VERIFY. Invoke at the start of any feature, multi-file bug fix, schema/API change, refactor, or ambiguous request."
---

# Master SWE Workflow Orchestrator

Disciplined 6-step engineering pipeline that coordinates discovery, assumption stress-testing, zero-placeholder planning, scoped execution, security review, and fresh verification—while preventing installed community skill packs from colliding.

## Trigger & Fast-Path Eligibility

- **Mandatory Full Pipeline:** Any new feature, multi-file bug fix, schema/migration change, auth/security edit, refactor, or ambiguous request.
- **Fast-Path Exception (`BUILD -> VERIFY` only):** Allowed **ONLY** for trivial 1-line fixes, literal typos, or copy changes with zero contract/state impact.
- **One-Way Complexity Ratchet:** If a fast-path or bounded edit exposes unexpected coupling, schema changes, or auth/state edge cases mid-task, **STOP**, announce the upgrade, and step back to `RESEARCH` + `GRILL`.

## Pipeline Sequence & Skill Routing Map

Execute strictly in order. At each step, load the **Primary Stage Owner** below. Upstream community skills (`obra/superpowers`, `affaan-m/everything-claude-code`, `mattpocock/skills`, `vercel-labs/agent-skills`) may be consulted as supporting domain checklists, but **never** override `AGENTS.md` or skip a stage gate.

```text
1. RESEARCH  ->  2. GRILL  ->  3. PLAN  ->  4. BUILD  ->  5. REVIEW  ->  6. VERIFY
```

| Step | Primary Stage Owner | Bundled Specialist / Modifier (`./skills/`) | Upstream Harmony Slot (Optional) | Required Output / Hard Gate |
| :--- | :--- | :--- | :--- | :--- |
| **1. RESEARCH** | `research-and-brainstorm` | `ponytail` *(7-rung YAGNI & reuse ladder)* | `superpowers:brainstorming` | Scope classified (`Spike \| Bounded \| Architectural`), repo helpers + proven libraries checked, design approved by human. |
| **2. GRILL** | `grill-me` | `security-audit` *(Guidance mode)* | `mattpocock:grill-me`, `improve-codebase-architecture` | Decision tree, module depth, TOCTOU races, auth/serializer leaks, and failure modes interrogated and locked. |
| **3. PLAN** | `plan-and-groom` | — | `superpowers:writing-plans` | *(Architectural / Multi-step)* Written PRD, file map, API contract, and 2–5 min tasks with zero `TODO`/`TBD` placeholders. |
| **4. BUILD** | `implement-task` | `ponytail` *(minimal working diff)* | `ecc:coding-standards`, `frontend-patterns`, `backend-patterns`, `superpowers:systematic-debugging` | Sequential task execution, strict file scope, library reuse, clean feature-flag isolation. |
| **5. REVIEW** | `code-review-and-security` | `security-audit` *(Guidance mode on PRs; Full 6-phase audit on explicit `/security-audit`)* | `ecc:security-review`, `superpowers:requesting-code-review`, `receiving-code-review` | Cold-context diff audit against plan, layers, trust boundaries, and YAGNI. Zero Critical/Important findings open. |
| **6. VERIFY** | `verify-before-completion` | `playwright-skill` *(dev-server detection + browser runner)* | `superpowers:verification-before-completion`, `playwright-cli` | Fresh post-edit `lint` + `build` + `test` (+ Playwright browser check when UI/routes/forms/auth changed). |

## Step-by-Step Orchestration Protocol

1. **Read Project Context First:** Check root `AGENTS.md` and relevant `docs/*.md` (`architecture.md`, `clean-code-guidelines.md`, `ai-engineering-guidelines.md`, `testing-and-verification.md`).
2. **Announce Classification & Step:** State clearly: *"Classifying this task as `[Trivial Fast-Path | Spike | Bounded | Architectural]`. Starting at Step `[N]` (`[skill-name]`)."*
3. **Enforce Hard Stop Gates:**
   - Do **not** enter `BUILD` without human sign-off on the `RESEARCH` + `GRILL` design (in-chat summary for `Bounded`; written `templates/hld-lld.md` + `templates/prd-and-plan.md` for `Architectural`).
   - Do **not** declare done, commit, or open a PR without fresh `VERIFY` command output executed after the final edit.
4. **Capture Institutional Memory:** If the same failure or misconception occurred twice during the session, propose a 1-line addition to `AGENTS.md` Section 6 before closing.

## Red Flags (Stop Immediately)

| Rationalization | Enforcement Reality |
| :--- | :--- |
| *"I already see where to edit; let me code while explaining."* | Unapproved code wastes tokens when assumptions are wrong. Finish `RESEARCH` + `GRILL` and wait for approval. |
| *"Two installed planning skills suggest different folders."* | `AGENTS.md` wins, then `plan-and-groom`. Never run two competing planning workflows on one task. |
| *"Lint passed and the diff looks tiny—skip tests/browser."* | Proceed to `verify-before-completion`. Evidence before claims, always. |
