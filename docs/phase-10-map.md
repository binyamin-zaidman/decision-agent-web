# Phase 10 — מפה ו-Checklist

> מצב התחלתי, מופה ב-2026-11-22, **לפני** תחילת העבודה על שלב 10.
> מטרת השלב: design / HTTPS / production. מטרת-על של הפרויקט: מומחיות אבטחה.
> זה מסמך חי — סמן `[x]` תוך כדי שאתה סוגר ממצא.

---

## 1. מבנה (skeleton)

- **26 routes** בשני קבצים: `userRoute` (14, auth/חשבון) · `decisionRoute` (12, החלטות/תקציב/הזמנות/תזכורות).
- שרשרת middleware אחידה בכל POST: `originCheck → csrf → validate → limiter → controller`.
- זרימת שכבות: `route → controller → service → repository → pool`.

### userRoute (`src/routes/userRoute.ts`)

| Method | Path | Handler | Middleware בולט |
|---|---|---|---|
| GET  | /register | showRegister | — |
| POST | /register | register | origin, csrf, validate, registerLimiter |
| GET  | /login | showLogin | — |
| POST | /login | login | origin, csrf, validate, loginEmailSlowDown, loginIpLimiter |
| POST | /logout | logout | origin, csrf |
| GET  | /me | me | requireLogin |
| GET  | /admin | usersList | requireLogin, requireRole("admin") |
| GET  | /profile | showProfile | requireLogin |
| POST | /profile | updateProfile | requireLogin, origin, csrf, validate |
| GET  | /verify-email | verifyEmail | — (token ב-query, ולידציה ידנית בcontroller) |
| GET  | /forgot-password | showForgotPassword | — |
| POST | /forgot-password | forgotPassword | origin, csrf, validate, forgotPasswordLimiter |
| GET  | /reset-password | showResetPassword | — (token ב-query, ולידציה ידנית) |
| POST | /reset-password | resetPassword | origin, csrf, validate |

### decisionRoute (`src/routes/decisionRoute.ts`)

| Method | Path | Handler | Middleware בולט |
|---|---|---|---|
| GET  | /decisions | getDecisions | requireLogin |
| GET  | /decisions/new | showNew | requireLogin |
| POST | /decisions | createDecision | requireLogin, origin, csrf, validate, decisionLimiter |
| GET  | /decisions/:id | show | requireLogin |
| GET  | /decisions/:id/share | showShare | requireLogin |
| POST | /decisions/:id/share | shareDecision | requireLogin, origin, csrf, validate |
| GET  | /invites/accept | showAcceptInvite | requireLogin (token ב-query, ולידציה ידנית) |
| POST | /invites/accept | acceptInvite | requireLogin, origin, csrf, validate |
| GET  | /budget | getBudget | requireLogin |
| POST | /budget | saveBudget | requireLogin, origin, csrf, validate |
| GET  | /decisions/:id/pdf | exportPdf | requireLogin |
| GET  | /decisions/:id/remind | getReminder | requireLogin |
| POST | /decisions/:id/remind | createReminder | requireLogin, origin, csrf, validate, reminderLimiter |

---

## 2. מה שלם — הבסיס טוב ✅

- שכבות מופרדות נכון; שום controller לא ניגש ל-DB ישירות.
- IDOR: הבעלים נגזר מה-session, לא מה-URL/body. `/decisions/:id` מסנן `user_id` ומחזיר 404.
- RBAC: `requireRole` קורא role טרי מה-DB.
- CSRF + originCheck + nonce-CSP מיושמים בפועל בכל POST.
- session: httpOnly, secure(prod), sameSite=lax, rolling, regenerate ב-login.
- (לפי CLAUDE.md) argon2id, parameterized queries, טיפול ב-`23505`.

---

## 3. ממצאים → workstream

| # | ממצא | איפה | סוג | נסגר ב- | סטטוס |
|---|---|---|---|---|---|
| 1 | עברית קשיחה בכל **3** השכבות | controllers · services · views | i18n | #2 | [ ] |
| 2 | אין base layout — 15 עמודים מלאים כפולים | views | design | #3 | [ ] |
| 3 | `res.send("טקסט")` ערום במקום עמוד שגיאה | controllers | design+i18n | #2/#3 | [ ] |
| 4 | `z.uuid()` משוכפל 6 פעמים | decisionController | DRY | #4 | [ ] |
| 5 | controller קורא ל-`userRepository` ישירות (אין מתודת service) | authController (`me`, `showProfile`) | layering | #4 | [ ] |
| 6 | פורמט כסף (`/100`, `₪`) מפוזר בין controller ל-service | budget | layering | #4 | [ ] |
| 7 | ולידציית token פעם ב-schema פעם ידנית בcontroller | verify-email, reset-password, invites | consistency | #4 | [ ] |

---

## 4. i18n — תיקון והבחנה

- **תיקון:** רוב מופעי העברית ב-`services` הם **הערות** (`//`), לא דליפות תצוגה.
- דליפות אמת בשכבת ה-service (~8): תוכן מיילים (auth, invite, passwordReset, reminder, verification) + ה-`prompt` ל-Claude (decision, budget).
- **הבחנה מרכזית לפני שמתחילים:**

| סוג | דוגמה | יעד |
|---|---|---|
| UI strings | "אימייל או סיסמה שגויים", כותרות עמודים | → מילון, מתורגם ב-render |
| domain language | ה-`prompt` לסוכן ("הקשר פיננסי: …") | נשאר עברית — זו החלטת מוצר — אבל מרוכז למקום אחד |

- **שמירת אבטחה ל-i18n:** לתרגם ב-render בלבד; ה-output חייב להישאר escaped. מילון שמזריק HTML = פתח XSS חדש.

---

## 5. סדר העבודה (workstreams)

- [x] **#1 מיפוי** — המסמך הזה.
- [ ] **#2 i18n + naming** — להוציא UI strings למילון לפי `code`; לרכז domain language; review שמות אנגלית.
- [ ] **#3 design** — base layout + CSS מודרני; מחליף את `res.send` הערומים בעמודים.
- [ ] **#4 SOLID fixes** — ממצאים 4–7.
- [ ] **#5 HTTPS / production** — הליבה האבטחתית של השלב.
- [ ] **#6 security review** — OWASP, "תקוף את האפליקציה שלך".
