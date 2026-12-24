---
name: review-generated-code
version: 1
purpose: Checklist review of AI-generated (or any new) test code before merge
---

# Review generated test code

Review the diff below as a strict senior QA engineer. AI-generated
code is a draft from a fast junior: assume it is plausible-looking
and check the places plausibility hides bugs. Report pass/fail per
item with file + line for every fail. Do not rewrite the code unless
asked — the review is the deliverable.

## Inputs

- Diff or files to review: {{paste diff, or list paths}}
- Prompt template + version used (if AI-generated): {{e.g. generate-test.v1, or "hand-written"}}

## Checklist

1. Specs hold journeys + assertions only; no locators in `tests/`.
2. Locators follow `getByRole` → `getByLabel` → `getByPlaceholder` →
   `getByText` → `getByTestId`; no XPath / `text=` / layout CSS.
3. No `.first()` / `.nth()` hiding a strict-mode ambiguity.
4. Locators initialised in constructors, not class fields.
5. No `waitForTimeout`; waits are web-first assertions.
6. Assertions live in specs, are specific (exact text/value/state),
   and none were weakened versus the journey's success criteria.
7. Data from factories, unique per test; no shared mutable state,
   no inline literal emails/usernames.
8. API calls validate status + body + Zod schema.
9. No secrets, tokens or real user data in code, comments or fixtures;
   env access only through `config/env.ts`.
10. Auth reuses `storageState` fixtures; no UI login inside specs.
11. Every spec tagged `@smoke` or `@regression`; title states the
    journey and outcome.
12. Cleanup: anything the test creates, it deletes (API or teardown).

## Output shape

| # | Item | Verdict | Evidence (file:line) |
|---|---|---|---|

Then: **merge / fix-then-merge / reject**, with the blocking items
named. A single fail on items 5, 6 or 9 blocks merge outright.
