<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:020617,50:0369a1,100:22d3ee&height=180&section=header&text=QA%20Automation%20Lab&fontSize=42&fontColor=ffffff&animation=fadeIn&desc=Vitest%20unit%20tests%20%2B%20Playwright%20e2e%20%2B%20security%20tests&descSize=16" alt="QA Automation Lab" />

<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
<img src="https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest" />
<img src="https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white" alt="Playwright" />


**Live demo:** https://qa-automation-lab-xi.vercel.app

</div>

## Problem

Login forms are where most web apps get attacked first: weak validation, error messages that leak which field was wrong, and role checks that only hide buttons instead of enforcing access. I built this lab to practice testing those cases properly, with fast unit tests for the logic and real browser tests for the user flow. It supports my goal of studying cyber security at MS level with hands-on QA and security testing.

## Features

- Tiny local login app (admin and normal user roles), served by a zero-dependency Node script
- Working dashboard after login: run 12 built-in QA checks in the browser against the same auth, validation and RBAC rules, with pass/fail list and count
- Test case tracker: add a test case, mark pass or fail, delete, filter by status, with live stats
- Bug reports: title, severity and details, saved in browser localStorage, with status change (Open, In progress, Fixed) and delete
- Export QA report (CSV) button downloads all test cases and bugs; user text is quoted and formula starts (=, +, -, @) are neutralised so the file cannot inject a spreadsheet formula
- Admin panel lists demo users and can reset all saved dashboard data
- Unit tests for auth logic, form validation and RBAC rules
- Security test suite: XSS payloads, SQL-injection style input, empty/whitespace credentials, generic error behaviour, password never returned
- Failed-login lockout: 5 wrong passwords for one email lock that email for 60 seconds, even for the correct password; a successful login clears the counter
- Playwright end-to-end tests: admin flow, user flow, wrong password, validation, logout, XSS does not execute, injection does not log in
- Accessible locators in e2e tests (role and label), not brittle CSS selectors

## Architecture

```text
qa-automation-lab/
  app/index.html        Demo login page (validation + RBAC UI states)
  server.mjs            Tiny static server on port 4173
  src/
    auth.ts             Login logic and role check (pure, unit-testable)
    validation.ts       Email/password validation rules
    loginAttempts.ts    Failed-login lockout rules (5 tries, 60 second lock)
    report.ts           QA report CSV export (quoting + formula-injection guard)
  tests/
    unit/auth.test.ts       Auth, RBAC and validation unit tests
    unit/security.test.ts   Security-focused unit tests
    unit/loginAttempts.test.ts  Lockout unit tests (limit, expiry, per-email, reset on success)
    unit/report.test.ts    CSV export unit tests (quoting, formula injection, empty report)
    e2e/login.spec.ts       Playwright user-flow tests
    e2e/dashboard.spec.ts   Playwright dashboard tests (checks, test cases, bugs, admin reset)
    e2e/security.spec.ts    Playwright security tests
  playwright.config.ts  Starts the demo server automatically for e2e
  vitest.config.ts      Unit tests only (e2e excluded)
```

The logic in `src/` is the source of truth and is unit tested. The demo page mirrors the same rules in the browser so Playwright can test the real user experience.

## Test coverage

| Area | Unit (Vitest) | E2E (Playwright) |
| --- | --- | --- |
| Login success (admin/user) | Yes | Yes |
| Wrong password / unknown user | Yes | Yes |
| Generic error, no field leak | Yes | Yes |
| Required fields, email format, password length | Yes | Yes |
| RBAC: admin panel visibility | Yes | Yes |
| XSS payloads rejected, no script execution | Yes | Yes |
| SQL-injection style input | Yes | Yes |
| Logout flow | No | Yes |
| Dashboard QA checks run in browser | No | Yes |
| Test case add, mark pass, filter, stats | No | Yes |
| Bug report, status change, validation | No | Yes |
| Admin demo users and data reset | No | Yes |
| Saved data survives reload (localStorage) | No | Yes |
| Login lockout after 5 failed attempts | Yes | Yes |
| QA report CSV export, formula injection guard | Yes | Yes |

## Setup

```bash
npm install
npm test            # Vitest unit + security tests
npm run typecheck   # TypeScript check (includes e2e specs)
npm start           # demo app at http://localhost:4173
```

End-to-end tests (first run downloads a Chromium browser):

```bash
npx playwright install chromium
npm run test:e2e
```

No environment variables are needed. Demo accounts, local only: `admin@example.com / Admin123!` and `user@example.com / User123!`.

## Security notes

- Email validation uses a strict allow-list pattern, so payloads containing `<`, `>` or quotes are rejected. A security test caught a weaker regex during development and it was tightened.
- Login errors are identical for unknown users and wrong passwords, so the form cannot be used to enumerate accounts.
- The demo page writes messages and saved items with `textContent` and `createElement`, never `innerHTML`, so user input is not rendered as markup. A dashboard e2e test adds a script-tag test case title and checks it shows as text and does not execute.
- CSV export treats test case and bug text as untrusted: commas, quotes and newlines are quoted, and a leading =, +, - or @ is prefixed with an apostrophe so opening the report cannot run a spreadsheet formula.
- Repeated password guessing is slowed by the lockout: after 5 failures the email is locked for 60 seconds and the lock does not grow while locked.
- Demo credentials exist only for local testing and must never be reused in a real system.

## Roadmap

- Add API-level tests against my Secure Auth API project
- Add accessibility checks with Playwright and axe
- Add GitHub Actions CI to run unit tests on every push
- Visual regression snapshots for the login and dashboard states

## What I learned

- Splitting testable logic from UI keeps unit tests fast and meaningful
- Testing negative and security paths matters as much as the happy path
- Role and label locators make e2e tests readable and resilient

---

Built by [Aman Shafaqat](https://github.com/amanshafaqat) · Open to onsite and remote roles · Applying for MS in Cyber Security
