# Research & Discovery Brief: [Feature / Fix Name]

- **Date:** YYYY-MM-DD
- **Author:** [Name]
- **Scope Classification:** `Spike` | `Bounded` | `Architectural` *(If uncertain, choose the heavier path)*

---

## 1. Problem Statement & Success Goal
- **Current Behavior / Pain:** [1–2 sentences describing what breaks or is missing today]
- **Target Outcome:** [1 sentence defining measurable success]
- **Strict Non-Goals (YAGNI):**
  - [Explicitly excluded capability 1]
  - [Explicitly excluded capability 2]

---

## 2. Existing Codebase Reuse Scan
*Check existing services, hooks, schemas, UI primitives, and middlewares before proposing anything new.*

| Existing Module / File | What We Reuse As-Is | Changes Needed (If Any) |
| :--- | :--- | :--- |
| `lib/api-client.ts` | Envelope unwrapping & typed error classes | None |
| `services/[domain]Service.ts` | `[Existing validation / gate helper]` | `[Extend / Call directly]` |

---

## 3. Build vs. Library Evaluation
*Never write custom parsers, state engines, sanitizers, or complex UI primitives when a proven library solves it.*

| Capability Needed | Option A: Existing / Proven Library | Option B: Custom Implementation | Verdict & Rationale |
| :--- | :--- | :--- | :--- |
| `[e.g., HTML Sanitization / Schema Validation / Queue]` | `[Package @ version, bundle size, maintenance status]` | `[Estimated LOC & edge-case risk]` | **[Pick Library / Reuse Helper]** — `[Why]` |

---

## 4. Blast Radius & Callers Map
- **Routes / UI Views Affected:** `[List exact routes or components]`
- **Services / Workers Affected:** `[List exact services/jobs]`
- **Database / Cache / Env Impact:** `[New tables, indexes, Redis keys, or env vars]`
- **Untouched WIP / Off-Limits Files:** `[List files explicitly excluded from scope]`

---

## 5. Candidate Approaches & Recommendation
1. **Option 1 (Recommended):** `[Summary]` — *Trade-offs:* `[Pros vs. Cons]`
2. **Option 2:** `[Summary]` — *Trade-offs:* `[Pros vs. Cons]`

---

## 6. Open Questions for Human Sign-Off
- [ ] `[Question 1 requiring product or architectural ruling before GRILL/PLAN]`
- **Approval Gate:** `[ ] Approved by human partner on YYYY-MM-DD`
