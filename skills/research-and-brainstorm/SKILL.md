---
name: research-and-brainstorm
description: "Step 1 of the SWE pipeline. Use before designing or coding any feature, refactor, or behavioral change to classify scope, inspect existing repo helpers, evaluate proven libraries vs. custom code, map blast radius, and obtain human design approval."
---

# Research & Brainstorm (Library-First Discovery)

Turn product requests into right-sized, library-leveraged engineering designs before writing implementation plans or code. Harmonizes `obra/superpowers` (`brainstorming`) with strict Library-First and Blast-Radius discipline.

## Hard Approval Gate

> **STOP RULE:** Do NOT invoke `implement-task`, scaffold files, or modify production code until you have presented the researched design and received explicit human approval. Ceremony scales with task complexity; the approval gate never does.

## Step 1: Classify Scope Loudly

Inspect `AGENTS.md`, `docs/architecture.md`, and the target directory, then announce one of three paths so your human partner can confirm or override:

1. **`Spike` (Feasibility Probe):** Output is an answer/recommendation, not production code. Frame the probe in 2–3 sentences, get approval, run the cheapest valid experiment, label any prototype code throwaway, and report findings.
2. **`Bounded` (Well-Scoped Change to an Existing Flow):** An existing route, service, or component already models this flow in the repo, and the change touches `<= 3` files without new architectural boundaries. Present research + concise design **in chat** (files touched, library/helper reused, edge cases, verification plan), run a quick `grill-me` check, and **WAIT for explicit "yes"**.
3. **`Architectural` (New Subsystem, Schema, Integration, or Cross-Cutting Contract):** Follow the full flow below using `templates/research.md` -> `grill-me` -> `plan-and-groom`.

*(When uncertain between `Bounded` and `Architectural`, choose `Architectural`.)*

## Step 2: Mandatory Reuse & Library-First Scan

Before proposing any custom logic:
1. **Repo Helper Scan:** Search `lib/`, `services/`, `hooks/`, `components/ui/`, and `integrations/` for existing clients, validators, UI primitives, and middlewares.
2. **Installed Dependency Scan:** Check `package.json` / `pyproject.toml` / `go.mod`—can an already-installed library solve 90% of this?
3. **External Library Evaluation:** If non-trivial mechanics are required (rich math/text editing, HTML/LaTeX sanitization, schema parsing, rate limiting, queue scheduling, date/timezone math, drag-and-drop, crypto/JWT), evaluate 1–2 small, actively maintained libraries against custom code:
   - Document package version, maintenance health, bundle/server boundary compatibility (e.g., client-safe vs Node-only), and LOC saved.
   - **Default verdict:** Reuse repo helper > use installed dependency > adopt vetted lightweight library > write custom code last.

## Step 3: Map Blast Radius

List every boundary the change touches:
- Upstream callers (UI pages, API routes, webhooks, cron jobs, AI agent tools).
- Downstream state (DB tables/migrations, Redis keys, caches, external vendor APIs, `.env` variables).
- Adjacent WIP or off-limits files that must **not** be touched.

## Step 4: Clarify & Present Options

- If requirements have genuine ambiguity, ask **high-signal questions** (one focused question or tight multiple-choice batch—never pad with obvious questions answerable from the repo).
- For `Architectural` work, propose **2–3 concrete approaches**, lead with your recommended option, apply ruthless **YAGNI** (strip unrequested bells and whistles), and document the brief using `templates/research.md`.

## Exit Criteria

- [ ] Scope classified (`Spike | Bounded | Architectural`) and announced.
- [ ] Existing repo helpers and proven third-party libraries checked and documented.
- [ ] Blast radius, callers, and off-limits files mapped.
- [ ] Human partner explicitly approved the recommended approach -> hand off to `grill-me`.
