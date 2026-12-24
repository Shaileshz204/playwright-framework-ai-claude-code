---
name: generate-test
description: Generate a Playwright test following this framework's rules (POM, role-based locators, factories, tags). Use when the user asks for a new test, test case, or spec.
---

# Generate a Playwright test

1. Read `.claude/CLAUDE.md` first — its rules override everything below.
2. Identify the journey and the page(s) it touches. If a page object
   does not exist in `pages/`, create it first (extend `BasePage`,
   locators in the constructor, role-based selectors, no assertions).
3. Add test data to `data/factories.ts` if the journey needs new data.
   Never hard-code emails, usernames or passwords in the spec.
4. If the journey calls an API, add the client method in `api/` and the
   zod schema in `api/schemas.ts` before writing the spec.
5. Write the spec under `tests/ui/`, `tests/api/` or `tests/e2e/`
   (by journey type, not by page). Extend `fixtures/baseFixtures.ts`.
   Tag it `@smoke` or `@regression`. Keep business logic out of the spec.
6. Verify: `npx playwright test <file>`, then
   `npm run typecheck && npm run lint:locators`. Fix from the trace,
   never by adding `waitForTimeout` or a sleep.
7. Report: file paths, what the test covers, and the run result.
