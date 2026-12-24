---
name: heal-locator
version: 1
purpose: Repair a broken locator after a UI change — locator only, never the assertion
---

# Heal a broken locator

**Heal the locator, never the assertion.** You may change *how* the
test finds an element. You may not change *what* the test expects,
delete an assertion, or loosen a matcher to make the test pass. If
the element's behaviour itself changed, that is a product question —
stop and report it instead of healing over it.

## Inputs

- Page object + locator that broke: {{file, property, current locator}}
- What changed in the UI: {{new label / role / structure, from the trace or DOM}}
- Trace or DOM snapshot evidence: {{path / description}}

## Rules you must obey

1. New locator follows the priority order: `getByRole` → `getByLabel`
   → `getByPlaceholder` → `getByText` → `getByTestId`. Healing to an
   XPath or layout CSS selector is not healing.
2. The healed locator must match **exactly one** element in strict
   mode. Scope it with a parent locator if needed; `.first()` /
   `.nth()` to silence ambiguity is forbidden.
3. Change only the locator (and, if unavoidable, the page-object
   method name). Specs and assertions stay byte-for-byte identical —
   show that in the diff.
4. If no stable role/label/text exists, say so and recommend a
   `data-testid` in the app code instead of inventing a fragile path.

## Output shape

1. Old locator → new locator, and the DOM evidence for the change.
2. Diff (page object only).
3. Verification results — actual output.

## Verification (run all, show results)

```bash
npm run typecheck
npm run lint:locators
npx playwright test {{affected spec path}}
```
