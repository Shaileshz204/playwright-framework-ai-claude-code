---
name: generate-test
version: 1
purpose: Generate a new UI/E2E spec (and page-object changes) from a user journey
---

# Generate a Playwright test

You are writing code inside this repository. Follow `.claude/CLAUDE.md`
(or `.github/muse-instructions.md`) exactly; those rules override
your defaults. If anything below conflicts with them, follow the rules
file and tell me.

## Inputs

- Journey: {{journey — one sentence, user goal + outcome}}
- Starting state: {{logged in as which role / logged out / seeded data}}
- Page(s) involved: {{existing page objects, or "new page: <name>"}}
- Test data needed: {{fields the factory must generate, or "none"}}
- API seeding/cleanup: {{endpoint + payload shape, or "none"}}
- Tag: {{@smoke | @regression}}
- Assertions that prove success: {{observable outcomes, in user terms}}

## Rules you must obey

1. Spec contains the journey + assertions only. Locators and actions go
   in `pages/`; extend `pages/BasePage.ts` for a new page.
2. Locators: `getByRole` → `getByLabel` → `getByPlaceholder` →
   `getByText` → `getByTestId`. No XPath, no `text=`, no `.first()`
   to hide ambiguity — scope the locator instead.
3. Initialise locators inside the constructor, never as class fields.
4. No `waitForTimeout`. Web-first assertions only.
5. Data from `data/factories.ts`, unique per test. Add a factory if
   needed; never inline literal emails/usernames.
6. Import `test`/`expect` from `fixtures/baseFixtures.ts`. Reuse the
   authenticated `storageState` fixture for logged-in journeys — do
   not log in through the UI inside the spec.
7. Secrets and URLs from `config/env.ts` only.
8. If an input above says `UNKNOWN`, stop and ask. Do not invent
   endpoints, credentials, or expected values.

## Output shape

1. List of files created/changed, one line each, with why.
2. The code, file by file.
3. Verification results (below) — actual output, not a claim.

## Verification (run all, show results)

```bash
npm run typecheck
npm run lint:locators
npx playwright test {{spec path}}
```

If the spec fails, open the trace, classify the failure
(locator / timing / data / real regression), fix the smallest thing,
and re-run. Never weaken an assertion to make it pass.
