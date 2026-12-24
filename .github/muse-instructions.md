# Muse instructions — Playwright framework

These instructions apply to every Copilot suggestion and Copilot Chat
answer in this repository. They mirror `.claude/CLAUDE.md` so Claude
Code and Copilot generate the same style of code. If the two ever
disagree, `.claude/CLAUDE.md` wins — flag the drift in your reply.

## Framework shape

- `tests/` — specs only: journeys + assertions, tagged `@smoke` or
  `@regression`. No locators in specs.
- `pages/` — Page Objects: locators + reusable actions, no business
  assertions. Extend `pages/BasePage.ts`.
- `fixtures/` — `baseFixtures.ts` injects page objects and API clients;
  `auth.setup.ts` logs in once and saves `storageState`.
- `api/` — typed clients, central `endpoints.ts`, Zod schemas in
  `schemas.ts`. Every method validates status + body + schema.
- `data/` — factories for unique-per-test data; seeded users in
  `users.ts`. Never share mutable data between tests.
- `config/env.ts` — the only door to environment variables and secrets.
- `prompts/` — versioned prompt templates; reuse them instead of
  inventing a new prompt shape.

## Non-negotiable rules

1. Page Object Model, always. Specs import `test`/`expect` from
   `fixtures/baseFixtures.ts`, never from `@playwright/test` directly.
2. Locators in this order: `getByRole` → `getByLabel` →
   `getByPlaceholder` → `getByText` → `getByTestId`. No XPath, no
   `text=` selectors, no layout-dependent CSS. Scope an ambiguous
   locator; never `.first()` a strict-mode violation away.
3. Assertions live in specs, never inside page objects. A page object
   returns state; the spec asserts on it.
4. Initialise every locator **inside the constructor**. A class-field
   initialiser (`readonly btn = this.page.getByRole(...)`) throws under
   Playwright 1.65 class-fields semantics.
5. No `waitForTimeout`, ever. Use web-first assertions
   (`await expect(locator).toBeVisible()`) — they auto-retry.
6. Test data comes from `data/factories.ts` and is unique per test.
   Never inline literal emails/usernames in a spec; never mutate an
   imported constant.
7. API client methods parse responses through a Zod schema before
   returning. A 200 with the wrong shape must fail the test.
8. Secrets come from env via `config/env.ts` only. Never write a
   password, token or API key into code, a spec, a comment or a report.
9. Reuse fixtures for auth/setup/cleanup. Add a new fixture only when
   three specs would share the setup.
10. Tag every spec `@smoke` (fast pre-merge journey) or `@regression`.
11. Traces/screenshots/video stay failure-only. Never suggest
    `trace: 'on'` or `video: 'on'` globally.
12. Heal the locator, never the assertion. If a test fails, the fix
    must not weaken, delete or loosen an assertion to go green.

## When generating a new test

1. Read the relevant page object first; create it if missing.
2. Reuse an existing fixture; extend `baseFixtures.ts` only if needed.
3. New data → new factory in `data/factories.ts`.
4. API involved → client method + schema first, then the spec.
5. Finish by running, and showing the result of:
   `npm run typecheck && npm run lint:locators` and the new spec.

## When analysing a failure

Open the trace first; never guess from the error line. Classify in
order: (a) locator changed, (b) timing/network flake, (c) test-data
collision in parallel runs, (d) real application regression. Propose
the smallest fix that respects the rules above; if a rule exception is
needed, say so explicitly instead of silently breaking one.

## Style

- TypeScript strict; explicit return types on page-object methods.
- Test titles describe the journey and the outcome, not the steps:
  `user can complete checkout with a saved card @smoke`.
- Comments explain *why*, never restate *what* the code does.
