---
name: generate-api-test
version: 1
purpose: Generate an API client method, Zod schema and spec for an endpoint
---

# Generate an API test

You are writing code inside this repository. Follow `.claude/CLAUDE.md`
(or `.github/muse-instructions.md`) exactly.

## Inputs

- Endpoint: {{METHOD /path}}
- Auth: {{none | bearer token from env | session cookie via storageState}}
- Request shape: {{fields + types, or a sample payload with fake values}}
- Success response: {{status + sample body with fake values}}
- Error cases to cover: {{e.g. 400 validation, 401 unauthenticated, 404}}
- Tag: {{@smoke | @regression}}

## Rules you must obey

1. Path goes in `api/endpoints.ts` — never hard-code a URL in a spec.
2. Client method in the matching `api/*ApiClient.ts` (create one only
   for a genuinely new resource). It returns typed data, not raw
   responses, unless the spec is asserting on status/headers directly.
3. Add/extend the Zod schema in `api/schemas.ts`. The client parses
   every response through the schema: **status + body + schema**, all
   three, every time. A 200 with the wrong shape must fail.
4. Negative cases assert status *and* error body shape — not just
   "not 200".
5. Test data from `data/factories.ts`, unique per test; clean up
   created resources in the spec or fixture teardown.
6. Tokens/credentials from `config/env.ts` only. Sample payloads in
   this prompt contain fake values — keep them fake in code and tests.
7. If an input says `UNKNOWN`, stop and ask. Do not invent fields.

## Output shape

1. Files created/changed, one line each, with why.
2. Schema → client method → spec, in that order.
3. Verification results — actual output, not a claim.

## Verification (run all, show results)

```bash
npm run typecheck
npx playwright test {{spec path}} --project=chromium-api
```
