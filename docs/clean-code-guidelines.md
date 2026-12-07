# Clean Code, Security & Data Hygiene Guidelines

> Every rule in this guide is designed to be enforceable by an AI coding agent during `BUILD` and objectively verifiable in a pull request diff during `REVIEW`.

---

## 1. Naming, Functions & Control Flow

- **Intention-Revealing Naming:**
  - Functions & methods use **verb-noun** phrasing: `fetchOrderSummary`, `evaluateAccessGate`, `revokeRefreshToken`, `isValidSignature`.
  - Booleans carry predicate prefixes: `is`, `has`, `can`, `should`, `allow`.
  - Constants use `UPPER_SNAKE_CASE` with units where applicable: `MAX_RETRY_ATTEMPTS = 3`, `LOCKOUT_WINDOW_MS = 15 * 60 * 1000` (zero unexplained magic numbers).
- **Small, Single-Purpose Functions:** Keep functions focused on one level of abstraction (target `<= 50` lines). Extract complex validation, transformation, or persistence steps into named helpers when they clarify intent.
- **Early Returns Over Deep Nesting:** Cap indentation at 2–3 levels. Validate preconditions at the top and return/throw early instead of nesting `if / else` pyramids or chained ternaries.
- **Data-Driven Tables Over Conditional Chains:** Replace sprawling `switch` or `if / else if` trees with typed configuration maps or lookup tables (e.g., mapping domain profiles, error codes, or permissions in one declarative object with a safe fallback).
- **Comments Explain *Why*, Never *What*:** Delete comments that narrate obvious syntax. Comment non-obvious invariants, protocol quirks, or deliberate shortcuts (`// shortcut: <known limit>, revisit when <trigger>`).

---

## 2. Core Principles: KISS, DRY, YAGNI & Immutability

- **KISS:** Choose the shortest, most direct solution that handles real edge cases. A 40-line readable function beats a 200-line generic framework.
- **DRY (Rule of Three):** Deduplicate true domain rules immediately (single source of truth), but wait until a structural code pattern repeats across real callers before inventing a shared abstraction.
- **YAGNI:** Build zero unrequested flags, columns, endpoints, or "future-proof" adapters. Unused code is liability, not asset.
- **Immutability by Default:** Never mutate function arguments, Redux/React state, or shared config objects in place. Use object/array spread (`{ ...prev, status }`, `[...items].sort(...)`) so sorting and updates cannot cause stale-reference bugs.
- **Parallelize Independent Async Work:** Use `Promise.all([...])` (or `Promise.allSettled` when partial failure is tolerated) for independent I/O calls; never serialize independent reads into an accidental waterfall.

---

## 3. Typed Error Handling

- **Never match error strings:** Branch on typed error subclasses (`err instanceof ConflictError`, `err instanceof RateLimitError`) or stable `err.code` enums (`'NOT_AUTHORIZED'`, `'RESOURCE_LOCKED'`).
- **Fail loudly at boundaries, recover explicitly:** Do not swallow exceptions with empty `catch {}` blocks. Best-effort side effects (analytics, audit log, notifications) must log structured context before returning safely.
- **Sanitize client-facing 500s:** Log full error context server-side; return generic user-safe messages + request IDs on unexpected 500s (never leak stack traces, SQL errors, or internal paths).

---

## 4. Frontend & Bundle Hygiene (When Applicable)

- **Client/Server Package Boundary:** Never import Node-only or server-DOM libraries (e.g., `jsdom`, `undici`, `fs`, `isomorphic-dompurify`) into client-bundled components. Use browser-native or client-only packages (`dompurify`).
- **Pagination & Filter Reset Invariant:** Whenever a search query or filter changes in paginated UI, reset `page` to `1` atomically and clamp `page <= totalPages` on refresh.
- **Respect Reduced Motion & Accessibility:** Interactive controls require semantic elements, keyboard focus visibility, ARIA labels on icon-only buttons, and `prefers-reduced-motion` support on animations.

---

## 5. Security Baselines (Enforced on Every Endpoint)

### 5.1 Input Validation & Query Safety
- Validate **all** request bodies, route params, and query strings server-side with strict schemas (e.g., Zod):
  - Reject `NaN` or non-positive integer IDs with `400`.
  - Clamp pagination limits on both ends: `take = Math.max(1, Math.min(rawLimit || 20, 100))`.
  - Allowlist file upload MIME types, extensions, and byte sizes; sanitize any user-authored HTML/Markdown/LaTeX on both server and client.
- Use parameterized ORM/SQL queries exclusively—zero string concatenation in SQL or shell commands.

### 5.2 Authentication, Sessions & RBAC
- **HttpOnly Cookies for Browser Auth:** Store session/JWT tokens in `HttpOnly; Secure; SameSite` cookies—never `localStorage`. Never return raw `accessToken` or `refreshToken` strings in JSON bodies for browser clients.
- **Token Claim Separation & Rotation:** Sign refresh tokens with a dedicated `REFRESH_TOKEN_SECRET` (fail fast in production if missing or placeholder). Embed explicit `{ type: 'access' }` vs `{ type: 'refresh', jti }` claims, enforce claim checks in middleware, and rotate refresh tokens one-time-use on refresh.
- **Session Preservation:** Public registration or invite endpoints called by an already-authenticated admin must check existing auth context and avoid overwriting the caller's session cookies.
- **Explicit RBAC & Ownership:** Gate every admin route behind authentication + role middleware (`authorizeRole('ADMIN')`), and verify resource ownership (`record.userId === req.user.id`) on every tenant/user read or write.

### 5.3 CORS, CSRF & Rate Limiting
- **Shared Origin Allowlist:** Reject disallowed `Origin` headers cleanly with `403 ORIGIN_NOT_ALLOWED` (not an unhandled `500`). Verify `Origin` (with `Referer` fallback) on state-changing browser requests (`POST`, `PUT`, `PATCH`, `DELETE`).
- **Layered Rate Limiting & Lockout:** Enforce global rate limits, stricter auth/checkout per-IP + per-user rate limits, and temporary account lockout (`423 ACCOUNT_LOCKED` + `Retry-After`) after consecutive login failures. Configure `trust proxy` accurately in deployed environments so limiters key on client IP rather than load-balancer IP.

### 5.4 Zero-Leak Serializers & Structured Logging
- **Explicit Projection / DTOs:** Never return raw database user/attempt rows directly. Explicitly select public fields or strip sensitive keys (`passwordHash`, `refreshToken`, `secretKey`, pre-submission `answerKey` / `modelAnswer`).
- **Redacted Structured Logs:** Emit one-line JSON request/error logs (`timestamp`, `requestId`, `method`, `path`, `userId`, `status`, `durationMs`) with automatic redaction for `Authorization`, `Cookie`, passwords, tokens, and payment card data.

---

## 6. Database, Money & Environment Safety

- **Additive-First Migrations:** Write backward-compatible migrations first (add nullable/defaulted column -> backfill -> switch code -> drop legacy column in a later release). Verify existing data satisfies new constraints before adding `UNIQUE` or `NOT NULL`.
- **Race-Condition Backstops (No Check-Then-Insert TOCTOU):** Pre-checks (`findFirst`) are UX conveniences only. Back every uniqueness invariant with a database `UNIQUE` (or partial unique) index and catch constraint violations (`P2002` / `23505`) to return a clean `409 Conflict`.
- **Integer Money Only:** Store, validate, and transmit money in integers (minor units like cents/piasters, or documented whole-currency integers)—**never IEEE-754 floats**. Convert units at the external payment provider boundary only.
- **Fail-Fast Environment Config:** Validate all required environment variables at process startup (and production build time for public URLs). Reject missing secrets, placeholder secrets, or `localhost` / non-HTTPS API URLs in `NODE_ENV=production`. Keep `.env` gitignored; maintain `.env.example` with safe dummy values.
