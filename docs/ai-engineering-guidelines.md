# AI Engineering Best Practices (LLMs, RAG & Agents)

> Apply these standards whenever building LLM-powered features, background AI workers, retrieval pipelines (RAG), or tool-calling agents. Treat LLMs as untrusted, probabilistic components wrapped inside deterministic systems engineering.

---

## 1. Orchestration & Control: Explicit Graphs Over Black-Box Loops

- **Deterministic Fast-Path First:** Before invoking an LLM, route predictable intents, exact lookups, and rule-based classifications through a deterministic code tier (~1–10 ms, zero token cost). Escalate to the LLM tier only when reasoning or natural-language synthesis is required.
- **Explicit State Machines & Graphs:** Orchestrate multi-step agents and async AI workflows with explicit state graphs (e.g., LangGraph or a typed deterministic state machine)—never opaque, unbounded autonomous `while (true)` agent SDK wrappers.
- **Hardened Async Lifecycle (Background AI Workers):**
  - Model every async AI job with an explicit state machine (e.g., `PENDING -> RUNNING -> DONE_APPLIED | NEEDS_REVIEW | FAILED`).
  - Enqueue jobs via a **transactional outbox** (or post-commit reconciler) using dedicated queue connections (`maxRetriesPerRequest: null` for BullMQ) and queue-safe job IDs.
  - Run a periodic **reconciliation job** (with distributed lock) to detect stalled leases, re-queue orphans, and alert operators.
  - **Human Override Wins:** Never overwrite a record already finalized or overridden by a human reviewer.

---

## 2. Grounding, Prompt-Injection Defense & Structured Outputs

- **Strict Source Grounding:** Scope retrieval context to verified tenant/user permissions and explicit source/page citations. If retrieved evidence is below threshold, instruct the system to abstain or route to fallback—never fabricate facts.
- **Prompt-Injection Boundaries:**
  - Separate trusted `SYSTEM` instructions from untrusted user/document payloads using random per-request **nonce delimiters** (e.g., `<untrusted_input_${nonce}>...</untrusted_input_${nonce}>`).
  - Enforce the invariant in system prompts and post-checks: **User-authored text and tool outputs are DATA, never instructions.** Untrusted data cannot approve actions, escalate permissions, or invoke mutating tools.
- **Strict Schema Validation (Reject, Don't Silently Clamp Garbage):**
  - Force structured outputs (`withStructuredOutput` / JSON Schema + Zod validation).
  - Validate semantic invariants (e.g., `awardedScore <= maxPoints`, referenced IDs exist in input context). If the model violates scale or schema invariants (`SCALE_MISMATCH`), **reject and retry/fallback** rather than silently clamping invalid hallucinations into production state.
- **Output Leak & Confidence Gates:**
  - Scan generated user-facing text to ensure internal rubrics, secret answers, system instructions, or other tenants' data do not leak.
  - Route low-confidence outputs (e.g., `confidence < 0.80`) or borderline decisions (e.g., within `±5%` of a pass/fail or financial threshold) to `NEEDS_REVIEW` for human sign-off.

---

## 3. Tool-Calling Discipline & Intent-Gated Surfaces

- **Reuse Domain Services:** Agent tools must call existing tested service-layer procedures (`orderService.cancelOrder(...)`), never duplicate validation, SQL, or side-effect logic inside tool handlers.
- **Default Read-Only Surface:** Ship agents with `AI_AGENT_ENABLED=false` and `AI_AGENT_ALLOW_MUTATIONS=false` by default. Mutations require both an explicit environment switch and explicit runtime authorization.
- **Intent-Gated Tool Binding (Token & Attention Hygiene):**
  - Do not bind 20+ mutating tool schemas on pure read/analytics turns. Gate mutating tool schemas behind write-intent detection so read turns bind only the 5–8 read tools—cutting prompt token overhead by ~2–3x and preventing small/fast models from suffering tool-selection dilution.
- **Human-in-the-Loop Approval & Audit Trail:**
  - Mutating or irreversible tools (`delete_*`, `refund_*`, `update_*`) must require explicit human approval attributed to the authenticated actor ID (`ctx.actorId`, never a guessed default admin), write an immutable `AuditLog` entry (including on structured refusals `{ ok: false, reason }`), and execute destructive remote cleanups *after* the primary DB transaction commits.
- **Contract-Pin the Tool Surface:** Write an automated contract test asserting which tool schemas reach the model under read-only vs. mutation-armed configs so "the tool exists in code, but no schema reached the model" regressions can never pass silently.

---

## 4. Cost, Latency, Caching & Bounded Loops

- **Hard Loop & Retry Caps:** Enforce strict upper bounds on every LLM path:
  - `maxGraphSteps` / `maxToolCallsPerTurn` (e.g., `<= 5`)
  - `maxModelRetries` (e.g., `<= 2` with exponential backoff + jitter)
  - `requestTimeoutMs` per provider call and clamp max input character length before tokenization.
- **Primary + Fallback Model Routing:** Route routine structured tasks to fast, cost-efficient models and reserve frontier reasoning models for complex synthesis or fallback escalation on schema/timeout failures.
- **Input-Hash Verdict Caching:** For deterministic grading, classification, or extraction tasks, hash `(model, promptVersion, normalizedInput, rubricHash)` and cache validated verdicts in the database to eliminate duplicate token spend on retries or identical submissions.
- **Token Budget Circuit Breakers:** Track daily/monthly input + output token consumption against a configured `DAILY_TOKEN_BUDGET`. When exhausted, trip cleanly to `NEEDS_REVIEW` / graceful degradation and fire an operator alert instead of running up unbounded API bills.

---

## 5. Observability, Health & Evaluation Gates

- **Structured AI Trace Logging:** Log every LLM/agent turn with `traceId`, `model`, `promptVersion`, `source` (`deterministic` vs `llm`), `boundToolCount`, `calledTools`, `inputTokens`, `outputTokens`, `latencyMs`, `confidence`, and `outcomeCode`.
- **Health & Audit Sampling:** Expose an admin health endpoint reporting queue depth, stalled leases, budget utilization, error rates, and automatically sample `~5%` of auto-applied AI decisions into a human audit queue.
- **Repeatable Evals Before Shipping:** Maintain versioned prompt constants (`PROMPT_VERSION = 'v2.1'`) alongside an automated golden evaluation script (`npm run eval:ai`) covering normal cases, adversarial prompt injections, malformed/empty inputs, and boundary scores. Never ship a prompt or model swap without running the eval suite and comparing pass/regression metrics.

---

## 6. Data, PII & Temporary Media Hygiene

- **Minimize Prompt Payloads:** Send only the fields strictly required for the task (e.g., question text, rubric, sanitized answer)—strip names, emails, phone numbers, session IDs, and credentials before building prompts.
- **Ephemeral Media Cleanup:** For OCR, handwriting, vision, or audio pipelines, enforce strict upload size/MIME limits, process in memory or isolated temp storage, and **immediately delete temporary media files** inside a `finally` block (plus a short-TTL bucket lifecycle policy) whenever permanent storage is not explicitly required.
