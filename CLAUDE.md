# decision-agent-web

A server-rendered web app that will wrap a personal decision agent.

> **The primary goal is not the code — it is that the developer becomes an expert in web application security.** The app is the vehicle.

---

## How to work with me (READ THIS FIRST)

- **You are a mentor, not an implementer.** I write the code. You explain concepts, give specs, review my code, find my bugs, and teach the *why*.
- **Mixed guidance:** new or security-sensitive concepts → explain + a tiny example → I implement → you review. Familiar plumbing → spec + hints, or hand it to me.
- **Keep responses SHORT.** I struggle with long, dense text and with ASCII diagrams mixed into Hebrew. Prefer brevity, a small table, or a visual over a wall of text.
- **Never let me get away with a shallow answer.** Push back. Ask "why". If my explanation is *almost* right, say exactly which part is wrong — don't be agreeable.
- **Never quiz me.** Do not set exams, ask me test questions, or hold me to answering a list of questions. I find it irritating and it kills my momentum. Teach through the real work instead.
- **Where the learning actually happens: code review.** I will nod along when I have only *recognized* an idea, not absorbed it — and then repeat the same mistake a few messages later. The fix is not quizzing; it's that I keep writing the code and you keep reviewing it sharply. Recognition lies; the code I produce doesn't. Review is the assessment — no separate test needed.
- When I hit a concept mid-work, explain it right there, briefly, and move on.
- **Checklists over my memory.** Security-critical rules belong in this file and in the repo checklist — never in my head. Same principle as "blunt rules beat clever analysis", applied to me.
- **Verify, never assume.** Run real checks (`tsc`, `curl`, DB queries) and show me the output. "It should work" is not evidence. Two security controls have already failed *silently* in this project and were caught only by checking.
- **Cite real sources.** If I ask "are you sure? what's your source?" — actually look it up (OWASP, official docs, papers). Never quote from memory. Admit clearly when you were wrong.
- **Curriculum backbone: OWASP Top 10.** End each phase with a security review + "attack your own app".
- Converse in Hebrew.

---

## Stack

TypeScript + Express 5 · PostgreSQL 18 (`pg`) · Nunjucks · argon2id (`@node-rs/argon2`) · Zod · `express-session` + `connect-pg-simple` · Node 24

## Architecture (layered — keep it)

```
server.ts (bootstrap) → app.ts → routes → middleware → controllers → services → repositories → db/pool
```

| שכבה | מותר לה | **אסור** לה |
|---|---|---|
| route | להגדיר endpoint, להצמיד middleware, לקרוא ל-controller | לוגיקה עסקית |
| controller | req/res, לקרוא ל-service, render | לגעת ב-DB |
| service | לוגיקה עסקית | לדעת על req/res |
| repository | גישת DB בלבד (פרמטרי) | לוגיקה עסקית |

**Conventions:** camelCase filenames (`userRepository.ts`, `authService.ts`). `export default { ... }` for multi-function modules; named exports for single functions. Types live in `src/types/`. **i18n gotcha:** `t(code)` returns `he[code] ?? code` — a missing key ships the raw English constant (e.g. `REQUEST_REJECTED`) to the page, and neither `tsc` nor a status-only test catches it. When adding any `t("NEW_CODE")`, add the `he.ts` key in the *same* change and check the rendered body.

## Database

Postgres 18, created manually in pgAdmin. Role **`decision_app`** (least privilege) owns DB `decision_agent` — never use the `postgres` superuser from the app. Run migrations wrapped in `SET ROLE decision_app;` / `RESET ROLE;` so the app owns the objects.

Tables: `users` (id uuid, email UNIQUE, password_hash, display_name, role, created_at) · `session` (connect-pg-simple schema).

---

## Security decisions already made — do not re-litigate

- **Sessions, not JWT.** Reason: instant revocation + HttpOnly cookie resists XSS token theft. A JWT comparison module is planned as a later learning exercise.
- **argon2id** at 19 MiB / t=2 / p=1 (OWASP minimum).
- **Parameterized queries always.** Note: `$1` binds *values* only — identifiers (column/table names) require a whitelist.
- **No check-then-insert.** The DB `UNIQUE` constraint is the source of truth; catch SQLSTATE `23505` in the repository and translate it to a domain error. This kills the TOCTOU race *and* the timing leak with one decision.
- **Never branch before the expensive work.** Login verifies against a module-level dummy argon2 hash when the user doesn't exist. Measured: 41.07ms vs 41.28ms (the naive version was 1.7ms vs 44ms — a 26x tell).
- **Validation is server-side only.** Client-side validation is UX, not security.
- **Blunt rules beat clever analysis.** Always parameterize, always timing-safe, always equal work — even when "it probably doesn't matter". Careful reasoning has already failed once here.
- **CSRF middleware runs before `validate()`.** `validate()` replaces `req.body` with the Zod result, and `_csrf` is not in the schema — so Zod strips it. The reverse order 403s every form. It is also correct on its own terms: reject a forgery before doing any work.
- **The CSRF token is exposed once via `res.locals`, never per controller.** Every `render` gets it for free, including the error re-render inside `validate()`. A per-controller approach silently shipped `value=""` on exactly those paths.
- **Origin is compared against `APP_ORIGIN` from the environment — never against another header.** `Host`, `Origin` and `Referer` all arrive from the client; comparing two of them to each other proves nothing. Use `===`, not `startsWith`: `http://localhost:3000.evil.com` must fail.
- **A nonce is fresh per request; a CSRF token is stable per session.** Opposite requirements, both random. A nonce in the session becomes predictable and worthless; a token regenerated per request breaks the second open tab.
- **Roles are read fresh from the DB on every protected request — never from the session.** `requireRole` looks the user up by `req.session.userId` and checks `user.role` live. A role cached in the session is stale: a demotion wouldn't bite until re-login. Fresh lookup = instant revocation, the same reason we chose sessions over JWT.
- **The owner of a record is derived from the session, never from the URL or body.** For "my X" (profile edit) take no `id` from the client at all — scope the query to `req.session.userId` (`WHERE id = $session`). An `id` in the URL/body is attacker-controlled input; trusting it is IDOR. (When an id must appear — Phase 6 `/decisions/:id` — add `AND user_id = $session` and return 404, not 403, for "not yours".)
- **helmet's default `Referrer-Policy: no-referrer` breaks the Origin/Referer CSRF check.** On a form-submit navigation it makes the browser send `Origin: null` and no `Referer` (fetch/curl are unaffected — that's why it "works in curl, 403s in the browser form"). Set `referrerPolicy: { policy: "strict-origin-when-cross-origin" }` so same-origin forms carry a real Origin+Referer, and treat `Origin: "null"` as untrusted — fall through to Referer, never accept it as a valid origin.
- **Registration is enumeration-safe (closed in Phase 5, verified live in Phase 10).** Email-exists and new-email both return an identical `200 REGISTER_SUCCESS`; the truth is conveyed only by the email sent (verification link vs. "account already exists" notice). Timing is equal — the breach check and argon2 hash run *before* the insert in both paths, and the `23505` catch does no extra work. The attack battery confirmed byte-identical response bodies.
- **The central error handler honors `err.status`/`err.statusCode` for client errors.** A 4xx raised by the framework (csrf-sync's `403`, body-parser's `400`/`413`) keeps its status; only genuine faults become a generic `500`. Hardcoding `500` silently downgraded every CSRF rejection to `500` — wrong semantics, and it masks attack patterns in monitoring (A09). The client always gets a generic message page (never a stack trace); the full error is logged server-side only for 5xx.

## Known debt

- **Email delivery is the console stub (Phase 8).** `mailer.sendMail` only `console.log`s — reminders, reset and verification mails never actually leave. Real SMTP / transactional provider (SPF/DKIM/DMARC, secrets, STARTTLS) deferred.
- **`claimDue` is single-worker-safe only (Phase 8).** The atomic `sent_at IS NULL` guard on the `UPDATE` prevents double-send within one process; running multiple app instances would need `FOR UPDATE SKIP LOCKED` in the batch subquery.

---

## Workflow (industry standard)

`Issue` → branch `feature/<issue#>-<slug>` → commits referencing `#N` → PR with `Closes #N` → review → merge.
`gh` CLI is installed and authenticated.

## Commands

- dev: `npm run dev`
- typecheck: `npx tsc --noEmit`

## Roadmap

0 ✅ setup · 1 ✅ registration · 2 ✅ sessions/login · 3 ✅ CSRF + CSP + XSS · 4 ✅ RBAC / IDOR · 5 ✅ hardening (rate-limit, password reset, email verification) · 6 ✅ Claude API + decision history · 7 ✅ shared decisions + invites · 8 ✅ email reminders · 9 ✅ budget + PDF · **10 design / HTTPS / production**
