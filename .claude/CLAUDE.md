# CLAUDE.md — Framework rules for Claude Code

> This file is the contract between this framework and any AI writing
> code in it. Claude Code reads it before generating anything. Rules
> here override generic habits. If a request conflicts with a rule,
> follow the rule and say so.

## Source of truth
This framework is organised in 8 areas — tests/, pages/, fixtures/,
data/, api/, config/, .claude/ + CLAUDE.md, reports/ + CI — plus an
AI layer: .github/muse-instructions.md (same rules for Copilot),
prompts/ (versioned prompt templates) and docs/mcp-flow.md (how
agents explore via Playwright MCP). Start with tests, pages,
fixtures; then API, data, AI rules, CI.

## Non-negotiable rules
1. **Page Object Model, always.** Locators and reusable actions live in
   `pages/`. Specs contain journeys + assertions only — no locators,
   no business logic in `tests/`.
2. **Role-based locators first:** `getByRole` > `getByLabel` >
   `getByPlaceholder` > `getByText` > `getByTestId`. Never use
   `text=` / `:text()` selectors, XPath, or CSS that depends on layout
   or visible text order. Run `npm run lint:locators` after generating.
3. **Assertions live in specs, never in page objects.** A page object
   returns state (text, counts); the spec asserts on it.
4. **1.65 class-fields trap:** `useDefineForClassFields` is on.
   Initialise every locator INSIDE the constructor. A field like
   `readonly btn = this.page.getByRole(...)` throws at construction.
5. **No `waitForTimeout`, ever.** Use web-first assertions
   (`await expect(locator).toBeVisible()`) — they auto-retry.
6. **No shared test data.** Every generated value comes from
   `data/factories.ts` and is unique per test (timestamp + random
   suffix). Never mutate an imported constant.
7. **API: validate status + body + schema.** Every client method parses
   the response through a zod schema in `api/schemas.ts` before
   returning. A 200 with the wrong shape must fail.
8. **Secrets from env only.** URLs/credentials come from `config/env.ts`
   (backed by `.env`, git-ignored). Never write a password, token or
   API key into code, a spec, or a report. Never commit `.env`.
9. **Fixtures over copy-paste.** Auth, setup/teardown and cleanup go in
   `fixtures/`; a new spec extends `fixtures/baseFixtures.ts`.
10. **Keep specs tagged:** `@smoke` for the fast pre-merge journey,
    `@regression` for the rest. New journey specs get a tag.
11. **Traces on failure only.** Do not turn on `trace: 'on'` or
    `video: 'on'` globally — it slows the suite and fills the disk.
12. **AI-generated code is a draft.** It must pass `npm run typecheck`,
    `npm run lint:locators` and the test run, and a human reviews it
    before merge. AI never bypasses code review, assertions, or QA.

## How to generate a new test (for Claude Code)
1. Read the relevant page object in `pages/` (create one first if the
   page doesn't exist — follow `pages/BasePage.ts`).
2. Reuse an existing fixture from `fixtures/baseFixtures.ts`; add a new
   fixture only if three specs would share the setup.
3. Put test data in `data/factories.ts` (new factory) — never inline
   literal emails/usernames in the spec.
4. If the journey calls an API, add the method to the client in `api/`
   and the schema in `api/schemas.ts` first.
5. Tag the spec, run it (`npx playwright test <file>`), fix failures
   from the trace (`npx playwright show-trace`), then run
   `npm run typecheck && npm run lint:locators`.

## How to analyse a failure (for Claude Code)
1. Open the trace first — never guess from the error line alone.
2. Check, in order: (a) locator changed in the app, (b) timing /
   network (flaky, not broken), (c) test-data collision in parallel
   runs, (d) real app regression.
3. Propose the smallest fix that respects the rules above. If the fix
   needs a rule exception, say so explicitly — do not silently break one.

## Interview framing
This framework is the answer to "walk me through your framework":
8 areas, why each exists, the 1.65 traps it avoids, and how AI
(Claude Code, Copilot, MCP agents) is governed by written rules and
versioned prompts instead of generating random scripts.
