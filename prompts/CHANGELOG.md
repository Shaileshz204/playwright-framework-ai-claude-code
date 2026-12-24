# Prompt template changelog

Newest first. One entry per template version. Say what changed and why —
future you needs to know whether to upgrade.

## 2026-12-24

- `generate-test.v1.md` — initial version. Journey → spec + page object
  changes, role-based locators, factories for data, `@smoke`/`@regression`
  tag required, verification commands included.
- `generate-api-test.v1.md` — initial version. Endpoint → client method
  + Zod schema + spec; status + body + schema validation is mandatory.
- `analyse-failure.v1.md` — initial version. Trace-first diagnosis with
  the four-way classification (locator / timing / data / real regression).
- `heal-locator.v1.md` — initial version. Locator repair only;
  assertions are explicitly out of scope and must not be touched.
- `review-generated-code.v1.md` — initial version. Twelve-point review
  checklist mirroring the framework rules, pass/fail per item.
