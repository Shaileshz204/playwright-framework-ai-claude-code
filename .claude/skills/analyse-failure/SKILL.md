---
name: analyse-failure
description: Analyse a failing Playwright test from its trace and propose the smallest rule-compliant fix. Use when a test fails, is flaky, or the user pastes a failure.
---

# Analyse a Playwright failure

1. Read `.claude/CLAUDE.md` first.
2. Open the trace (`npx playwright show-trace <trace.zip>`) and the
   HTML report — never diagnose from the error message alone.
3. Classify the failure, in this order:
   a. Locator drift — the app changed a role/label/text.
   b. Timing — animation, slow network, or an element still `inert`
      behind a modal (Playwright 1.65 waits for not-inert).
   c. Test-data collision — two parallel workers used the same record
      (check `data/factories.ts` uniqueness).
   d. Real app regression — the app is actually broken.
   e. Framework bug — fixture, config or storage-state problem.
4. Propose the smallest fix that keeps every CLAUDE.md rule intact.
   If the fix needs an exception (e.g. a one-off wait), say so
   explicitly and explain why no rule-compliant fix works.
5. After fixing, re-run the single spec, then the whole project it
   belongs to (`--project=chromium-ui` etc.).
