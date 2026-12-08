# Decision Agent

A server-rendered web application that helps you think through a personal decision — a purchase, a price quote, a choice between options — with a structured analysis from the Claude API.

**Live:** https://decision-agent.duckdns.org

The project has a second goal beyond the product: it was built as a hands-on study of web application security, following the OWASP Top 10. Every control listed under [Security](#security) was implemented by hand, then attacked and verified against the running application.

## Features

- **Decision analysis** — describe a decision in free text and receive a structured result: what really matters, the options (including ones you did not mention), pros, cons, risks and one clear recommendation.
- **Budget context** — save your financial details once, and every analysis takes them into account.
- **Decision history** — every analysis is stored and can be reopened.
- **Sharing** — share a decision with another user by email. A recipient who has no account yet receives an invitation link.
- **Reminders** — schedule an email reminder to revisit a decision.
- **PDF export** — download any decision as a PDF.
- **Accounts** — registration with email verification, password reset, profile editing and an admin page.
- **Hebrew interface** — all user-facing text is in Hebrew, right to left.

## Tech stack

| Area | Technology |
| --- | --- |
| Language and runtime | TypeScript, Node.js 24 |
| Web framework | Express 5 |
| Views | Nunjucks (server-rendered, auto-escaped) |
| Database | PostgreSQL 18 with `pg`, plain SQL migrations |
| AI | Anthropic Claude API with structured output validated by Zod |
| Validation | Zod |
| Sessions | `express-session` with a PostgreSQL store (`connect-pg-simple`) |
| Password hashing | Argon2id (`@node-rs/argon2`) |
| Email | Nodemailer over SMTP |
| PDF | Puppeteer |
| CI | GitHub Actions (type-check on every push and pull request) |

## Architecture

The backend is layered, and each layer has one job:

```
server.ts → app.ts → routes → middleware → controllers → services → repositories → PostgreSQL
```

| Layer | Responsibility | Not allowed |
| --- | --- | --- |
| Route | Declare the endpoint and attach middleware | Business logic |
| Controller | Read the request, call a service, render the response | Database access |
| Service | Business logic | Knowledge of `req` / `res` |
| Repository | Parameterized SQL only | Business logic |

```
src/
  app.ts, server.ts, config.ts
  routes/         endpoint definitions
  middleware/     CSRF, CSP nonce, origin check, rate limits, role and login guards, validation
  controllers/    request / response handling
  services/       auth, decisions, invitations, reminders, budget, PDF, mail
  repositories/   database access
  db/migrations/  SQL schema
  validation/     Zod schemas
  views/          Nunjucks templates
  i18n/           Hebrew strings
```

## Security

| Risk | Control |
| --- | --- |
| Stolen or stale sessions | Server-side sessions stored in PostgreSQL, so a session can be revoked instantly. The cookie is `HttpOnly`, `SameSite=Lax`, `Secure` in production, and expires after 30 minutes of inactivity. |
| Weak or leaked passwords | Argon2id at the OWASP minimum parameters (19 MiB, t=2, p=1). New passwords are checked against the Have I Been Pwned range API, which never receives the full hash. |
| CSRF | Synchronizer token on every state-changing form, plus an `Origin` / `Referer` check against the configured application origin. |
| XSS | Auto-escaped templates and a Content Security Policy with a fresh nonce on every request. No inline styles are allowed. |
| Broken access control | Roles are read from the database on every protected request, never from the session, so a demotion takes effect immediately. |
| IDOR | The owner of a record always comes from the session. Queries are scoped to the session user, and a record that belongs to someone else returns 404. |
| SQL injection | Parameterized queries everywhere. The application connects with a least-privilege database role. |
| User enumeration | Registration returns the same response whether or not the email exists. Login does the same amount of work for existing and unknown accounts: the measured response-time gap fell from 26x to under 1% (41.07 ms vs 41.28 ms). |
| Brute force and abuse | A global rate limit, per-IP and per-email throttling on login, and separate limits on registration, password reset, decision creation and reminders. |
| Misconfiguration | Environment variables are validated at startup, and the server refuses to boot when one is missing or invalid. HSTS is enabled. |
| Information leakage | A central error handler returns a generic page. Stack traces are logged on the server only. |

## Running locally

**Requirements:** Node.js 24, PostgreSQL 18 and an Anthropic API key.

1. Install the dependencies:

   ```bash
   npm ci
   ```

2. Create a database named `decision_agent`, owned by a dedicated role named `decision_app`. The application should not connect as the `postgres` superuser.

3. Run the SQL files in `src/db/migrations/`, starting with `schema.sql`.

4. Copy `.env.example` to `.env` and fill in the values:

   | Variable | Purpose |
   | --- | --- |
   | `DATABASE_URL` | PostgreSQL connection string |
   | `SESSION_SECRET` | At least 32 random characters |
   | `APP_ORIGIN` | The origin the app is served from, for example `http://localhost:3000` |
   | `ANTHROPIC_API_KEY` | Claude API key |
   | `PORT` | Optional, defaults to 3000 |
   | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Optional. Without them, emails are printed to the console instead of being sent. |
   | `CHROMIUM_PATH` | Optional path to a Chromium binary for PDF export |

5. Start the development server:

   ```bash
   npm run dev
   ```

   The app is then available at http://localhost:3000.

To type-check the project:

```bash
npx tsc --noEmit
```

## Development workflow

Every change follows the same path: issue → branch `feature/<issue#>-<slug>` → commits that reference the issue → pull request with `Closes #N` → review → merge. GitHub Actions type-checks every push and pull request.

## Known limitations

- There is no automated test suite yet. Security controls were verified manually against the running application.
- The reminder scheduler is safe for a single application instance only. Running several instances would need row locking (`FOR UPDATE SKIP LOCKED`) in the batch query.
