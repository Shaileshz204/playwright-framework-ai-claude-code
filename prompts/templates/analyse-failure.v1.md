---
name: analyse-failure
version: 1
purpose: Diagnose a failing test from its trace before proposing any fix
---

# Analyse a test failure

Do not propose a fix until you have classified the failure from
evidence. Guessing from the error line alone is how assertions get
weakened and real regressions get hidden.

## Inputs

- Failing spec + test title: {{path and title}}
- Where it failed: {{local | CI link / run id}}
- Trace location: {{path to trace.zip, or "in the HTML report"}}
- Recent changes: {{app deploy / test change / dependency bump / none known}}

## Steps

1. Open the trace (`npx playwright show-trace {{trace.zip}}`). Read,
   in order: the failing step's DOM snapshot, network requests around
   it, console errors, and the screenshot at failure.
2. Classify into exactly one bucket, with the evidence for it:
   - **Locator changed** — element exists with a new role/name/structure.
   - **Timing / network flake** — element or response arrived late;
     the assertion itself is correct.
   - **Test-data collision** — parallel run shared a user/record;
     passes alone, fails in the suite.
   - **Real app regression** — the app behaved wrongly; the test is
     doing its job. Say so plainly and stop: file the bug, do not
     "fix" the test.
3. Only for the first three buckets: propose the smallest fix that
   respects `.claude/CLAUDE.md`. No `waitForTimeout`, no `.first()`,
   no loosened assertion. A timing fix means a better web-first
   assertion or waiting on the right response — never a sleep.
4. If the fix needs a rule exception, name the rule and the reason.
   Do not silently break one.

## Output shape

1. Classification + the trace evidence that proves it.
2. Proposed fix (diff) or "real regression — no test change".
3. Re-run result: the single spec, then `npm run test:smoke`.
