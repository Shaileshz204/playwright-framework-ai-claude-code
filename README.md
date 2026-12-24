# Playwright + TypeScript Automation Framework

A production-style **Playwright + TypeScript** test automation framework for UI, API and end-to-end testing — built for maintainability, parallel execution, CI, and AI-assisted test generation with guardrails.

**Stack:** Playwright 1.65.0 · TypeScript 5.6 · Node.js 22+ · Zod schema validation · dotenv · GitHub Actions

**Demo applications:** SauceDemo (login / purchase journey) · TodoMVC (UI interactions) · JSONPlaceholder (REST API)

> 📺 Free full courses: [OneStop4All on YouTube](https://www.youtube.com/@QA_AutomationHub) — Playwright, TypeScript, Selenium, Java and Karate.
> 👍 Like • 🔁 Share • 🔔 Subscribe

---

## Table of Contents

- [Why this framework](#why-this-framework)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Setup](#setup)
- [Commands](#commands)
- [Configuration](#configuration)
- [Writing tests](#writing-tests)
- [Page Objects](#page-objects)
- [Fixtures and authentication](#fixtures-and-authentication)
- [API testing](#api-testing)
- [Test data](#test-data)
- [Reports, traces and debugging](#reports-traces-and-debugging)
- [CI/CD](#cicd)
- [AI-assisted testing rules](#ai-assisted-testing-rules)
- [Prompt templates (versioned)](#prompt-templates-versioned)
- [MCP flow](#mcp-flow)
- [Best practices](#best-practices)
- [Troubleshooting](#troubleshooting)
- [Interview explanation](#interview-explanation)

---

## Why this framework

A folder structure is not a framework. This framework adds the production pieces that keep a suite green at scale:

| Problem | Solution in this framework |
|---|---|
| Login in every test is slow and flaky | One `setup` project logs in once, saves `storageState`, E2E tests reuse it |
| Tests collide in parallel | Data factories generate unique values per test — no shared mutable data |
| Brittle locators | Role-based locators first (`getByRole`, `getByLabel`), enforced by a locator lint script |
| API returns 200 with wrong shape | Every API response is validated against a Zod schema — status + body + schema |
| Secrets in code | All URLs/credentials from environment variables via `config/env.ts`; `.env` is git-ignored |
| Failures are hard to debug | Trace on first retry, screenshot + video on failure, HTML report |
| AI generates random scripts | Standing rules for Claude Code (`.claude/CLAUDE.md`) and Copilot (`.github/muse-instructions.md`), versioned prompt templates in `prompts/`, MCP exploration grounded in the real accessibility tree; generated code must pass typecheck + lint + tests + human review |
| CI noise | Failures-only reporting in CI, smoke on push/PR, full suite nightly |

---

## Architecture

```
                        ┌─────────────────────────────┐
                        │          tests/             │
                        │  ui/        api/      e2e/  │
                        │  journeys + assertions only │
                        └──────────────┬──────────────┘
                                       │ imports test/expect from
                        ┌──────────────▼──────────────┐
                        │         fixtures/           │
                        │ baseFixtures (pages + API)  │
                        │ auth.setup (storageState)   │
                        └──────┬───────────────┬──────┘
                               │               │
                ┌──────────────▼───┐   ┌───────▼────────┐
                │      pages/      │   │      api/      │
                │ Page Objects     │   │ clients +      │
                │ locators+actions │   │ endpoints +    │
                │ no assertions*   │   │ Zod schemas    │
                └──────────────┬───┘   └───────┬────────┘
                               │               │
                        ┌──────▼───────────────▼──────┐
                        │   data/          config/    │
                        │ factories +    env.ts +     │
                        │ seeded users   .env         │
                        └─────────────────────────────┘
   Cross-cutting: playwright.config.ts (projects, reporters, trace)
                  .github/workflows/ci.yml (CI)
                  AI layer: .claude/ + .github/muse-instructions.md
                  (standing rules) · prompts/ (versioned templates)
                  docs/mcp-flow.md (agent + browser via MCP)
```

\* Page objects expose state and reusable actions; business assertions stay in specs so a failure reads as a broken journey, not a broken helper.

**Execution flow:** `setup` project authenticates once → `chromium-ui`, `chromium-api` and `chromium-e2e` projects run fully parallel → failures capture trace/screenshot/video → HTML report (+ failures-only view in CI) → CI uploads the report as an artifact.

---

## Project structure

```
playwright-framework-ai-claude-code/
├── tests/
│   ├── ui/                 # UI specs (login, todo)
│   ├── api/                # API specs (todos.api.spec.ts)
│   └── e2e/                # Authenticated journeys (purchase)
├── pages/
│   ├── BasePage.ts         # Shared base for all page objects
│   ├── LoginPage.ts
│   ├── InventoryPage.ts
│   └── TodoPage.ts
├── fixtures/
│   ├── baseFixtures.ts     # Extended test: page objects + API client
│   └── auth.setup.ts       # Login once, save .auth/user.json
├── api/
│   ├── AuthApiClient.ts
│   ├── TodoApiClient.ts
│   ├── endpoints.ts        # Central endpoint paths
│   └── schemas.ts          # Zod response schemas
├── data/
│   ├── factories.ts        # Unique data per test
│   └── users.ts            # Seeded user variants
├── config/
│   └── env.ts              # Typed environment access
├── utils/
│   └── check-locators.js   # Banned locator pattern guardrail
├── .claude/
│   ├── CLAUDE.md           # AI generation rules (the contract)
│   ├── hooks.json
│   └── skills/             # generate-test, analyse-failure
├── .github/
│   ├── muse-instructions.md  # Same rules, Copilot's format
│   └── workflows/ci.yml    # GitHub Actions pipeline
├── prompts/
│   ├── README.md           # How prompt versioning works
│   ├── CHANGELOG.md        # Per-template version history
│   └── templates/          # generate-test.v1, heal-locator.v1, …
├── docs/
│   └── mcp-flow.md         # Agent + Playwright MCP flow + diagram
├── .mcp.json.example       # Playwright MCP server config (example)
├── playwright.config.ts    # Projects, reporters, trace policy
├── .env.example            # Copy to .env (never commit .env)
├── package.json
└── tsconfig.json
```

---

## Setup

### Prerequisites

- Node.js **22 or newer** (`node --version`)
- npm

### Install

```bash
# 1. Environment file
cp .env.example .env        # fill in values; .env is git-ignored

# 2. Dependencies
npm install

# 3. Browser (Chromium)
npx playwright install chromium
# On a fresh Linux CI machine: npx playwright install --with-deps chromium
```

### Verify the setup

```bash
npm run typecheck       # TypeScript compiles clean
npm run lint:locators   # locator guardrail passes
npm run test:smoke      # fast @smoke journeys
```

---

## Commands

| Command | What it does |
|---|---|
| `npm test` | Full suite: setup → UI + API + E2E |
| `npm run test:smoke` | Only tests tagged `@smoke` (pre-merge gate) |
| `npm run test:ui` | UI project only (`chromium-ui`) |
| `npm run test:api` | API project only (`chromium-api`) |
| `npm run test:e2e` | Authenticated E2E project (`chromium-e2e`) |
| `npm run test:debug` | Playwright Inspector, step through a test |
| `npm run test:ui-mode` | Playwright UI mode (watch, time-travel) |
| `npm run report` | Open the last HTML report |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint:locators` | Fail on banned locator patterns |
| `npm run install:browsers` | Install Chromium for Playwright |

Useful one-offs:

```bash
npx playwright test tests/ui/login.spec.ts          # single file
npx playwright test -g "purchase"                   # by title
npx playwright test --headed                        # watch the browser
npx playwright test --workers=1                     # serial (debugging)
npx playwright show-trace test-results/.../trace.zip
```

---

## Configuration

All environment-specific values live in `.env` (copied from `.env.example`) and are read through the typed `config/env.ts`. Nothing environment-specific is hard-coded in specs.

| Variable | Purpose |
|---|---|
| `BASE_URL` | UI under test (SauceDemo demo) |
| `TODO_URL` | TodoMVC demo URL |
| `API_BASE_URL` | API under test (JSONPlaceholder demo) |
| `TEST_USERNAME` / `TEST_PASSWORD` | Test user credentials (demo values in `.env.example`; real secrets only in `.env` / CI secrets) |
| `CI` | `true` in CI: retries, failures-only report, `forbidOnly` |

Key `playwright.config.ts` decisions:

- `fullyParallel: true` — tests are isolated, so they run in parallel safely.
- `retries: 2` in CI, `0` locally — retries surface flakiness in CI without hiding it locally.
- `trace: 'on-first-retry'`, `screenshot: 'only-on-failure'`, `video: 'retain-on-failure'` — rich evidence, no disk bloat.
- `forbidOnly` in CI — a stray `test.only` fails the build instead of silently skipping the suite.
- Projects: `setup` (auth) → `chromium-ui` / `chromium-api` / `chromium-e2e` (depends on `setup`, loads `storageState`).

---

## Writing tests

Specs contain **journeys and assertions only** — no locators, no setup copy-paste. Import `test` and `expect` from the fixtures file, not from `@playwright/test` directly:

```ts
import { test, expect } from '../../fixtures/baseFixtures';

test('user can log in @smoke', async ({ loginPage, inventoryPage }) => {
  await loginPage.goto();
  await loginPage.login(env.username, env.password);
  await inventoryPage.expectLoaded();
});
```

Tagging convention:

- `@smoke` — fast, critical journeys; the pre-merge gate.
- `@regression` — everything else; runs in the full/nightly suite.

---

## Page Objects

- One class per page/screen in `pages/`, extending `BasePage`.
- Locators and reusable actions live in the page object; assertions about business outcomes live in the spec.
- **Locator priority:** `getByRole` → `getByLabel` → `getByPlaceholder` → `getByText` → `getByTestId`. Avoid XPath and layout-dependent CSS. `npm run lint:locators` enforces this.
- **Playwright 1.65 class-fields trap:** initialise locators **inside the constructor**. A field initialiser like `readonly btn = this.page.getByRole(...)` runs before the constructor body, when `this.page` is still undefined, and throws at construction.

```ts
export class LoginPage extends BasePage {
  private readonly loginButton: Locator;

  constructor(page: Page) {
    super(page);
    this.loginButton = page.getByRole('button', { name: 'Login' }); // ✅ constructor
  }
}
```

---

## Fixtures and authentication

`fixtures/baseFixtures.ts` extends Playwright's `test` with ready-to-use fixtures: `loginPage`, `inventoryPage`, `todoPage`, and `todoApi` (API client on the `request` fixture, disposed after the test). Each test gets fresh instances on its own browser context — full isolation, safe parallelism.

**Authentication** (`fixtures/auth.setup.ts`): the `setup` project logs in through the real UI once and saves the session to `.auth/user.json`. The `chromium-e2e` project loads it as `storageState`, so E2E tests start already logged in:

- No login UI repeated in every test (faster, less flaky).
- Credentials appear in exactly one place, read from env.
- `.auth/` is git-ignored — session files are never committed.

For role-based testing, add one setup file per role (`admin.setup.ts`, `user.setup.ts`) and one project per role.

---

## API testing

- Clients in `api/` wrap Playwright's `APIRequestContext`; endpoint paths are centralised in `api/endpoints.ts`.
- Every client method validates **status + body + schema**: the response is parsed through a Zod schema from `api/schemas.ts` before returning. A `200` with the wrong shape fails the test.
- Hybrid API + UI pattern: create/seed data through the API (fast, deterministic), verify the journey in the UI, clean up through the API.

```ts
test('GET /todos/1 returns a valid todo @smoke', async ({ todoApi }) => {
  const todo = await todoApi.getTodo(1); // status + schema already validated
  expect(todo.id).toBe(1);
});
```

---

## Test data

- `data/factories.ts` builds **unique data per test** (timestamp + random suffix) — parallel tests never collide on usernames, emails or IDs.
- `data/users.ts` holds seeded variants (standard, locked-out, problem user) for known-state scenarios.
- Never mutate an imported constant; never share mutable state between tests. If a test needs data, it creates it — via factory or API — and cleans up after itself.

---

## Reports, traces and debugging

| Artifact | When | How to open |
|---|---|---|
| HTML report | Every run (failures-only in CI) | `npm run report` |
| Trace | First retry | `npx playwright show-trace <trace.zip>` or from the HTML report |
| Screenshot | On failure | Attached in the HTML report |
| Video | Retained on failure | Attached in the HTML report |

Debugging workflow:

1. Reproduce locally: `npx playwright test <file> --headed` or `--debug`.
2. Open the trace — check the DOM snapshot, network and console at the failing step before guessing.
3. Classify: locator changed / timing or network flake / data collision / real app regression.
4. Fix the smallest thing that respects the framework rules; re-run the single test, then the smoke suite.

---

## CI/CD

GitHub Actions (`.github/workflows/ci.yml`):

- **On push / pull request to `main`** and **nightly (02:00 UTC)**: checkout → Node 24 → `npm ci` → install Chromium with deps → `typecheck` → `lint:locators` → full test run.
- HTML report uploaded as a build artifact (14-day retention), even on failure.
- CI mode (`CI=true`): 2 retries, 2 workers, failures-focused reporters, `forbidOnly`.
- Real credentials belong in CI secrets, never in the workflow file or the repo. (Demo credentials for the public demo apps are the only exception.)

Quality gates before merge: typecheck ✅ locator lint ✅ smoke suite ✅ code review ✅.

---

## AI-assisted testing rules

AI is a drafting assistant inside this framework, governed by `.claude/CLAUDE.md` — not an autopilot. The non-negotiables:

1. Page Object Model always; specs hold journeys + assertions only.
2. Role-based locators first; banned patterns fail `lint:locators`.
3. Assertions in specs, never hidden inside page objects.
4. Locators initialised in constructors (1.65 class-fields trap).
5. No `waitForTimeout` — web-first assertions auto-retry.
6. No shared test data — factories, unique per test.
7. API: status + body + Zod schema, every time.
8. Secrets from env only; never commit `.env`.
9. Fixtures over copy-paste setup.
10. Every spec tagged `@smoke` or `@regression`.
11. Traces/video on failure only, never globally on.
12. **AI-generated code is a draft:** it must pass typecheck, locator lint and the test run, and a human reviews it before merge. AI may heal a *locator*; it must never weaken an *assertion* to make a test pass.

Reusable AI skills live in `.claude/skills/` (`generate-test`, `analyse-failure`) so generation and failure analysis follow the same steps every time.

The same rule set is mirrored for Muse in `.github/muse-instructions.md`, so the tool changes but the generated code style does not. If the two files ever disagree, `CLAUDE.md` wins and the drift gets fixed in review.

## Prompt templates (versioned)

Prompts are framework assets, not throwaway chat text. `prompts/templates/` holds one template per recurring AI task, each with a version in its filename and front matter:

| Template | Task |
|---|---|
| `generate-test.v1.md` | Journey → spec + page-object changes |
| `generate-api-test.v1.md` | Endpoint → client method + Zod schema + spec |
| `analyse-failure.v1.md` | Trace-first diagnosis, four-way classification |
| `heal-locator.v1.md` | Repair a locator; assertions explicitly untouched |
| `review-generated-code.v1.md` | Twelve-point pre-merge checklist |

Rules (full detail in `prompts/README.md`): never edit a released version in place — a meaning-changing edit is a new version plus a `prompts/CHANGELOG.md` entry; fill every `{{placeholder}}` or mark it `UNKNOWN` so the model asks instead of inventing; note the template + version in the PR description so generation is reproducible.

## MCP flow

MCP (Model Context Protocol) lets an AI client call tools — here, **Playwright MCP** (`@playwright/mcp`) drives a real browser and returns accessibility snapshots, so the agent writes role-based locators from the real page instead of guessing CSS. Full guide with diagram and per-client config: [`docs/mcp-flow.md`](docs/mcp-flow.md). The short version:

```
goal → versioned prompt → standing rules → MCP exploration
     (browser snapshot + repo files) → draft in framework layers
     → typecheck + locator lint + run → trace-first fix loop
     → human review → merge → CI
```

Guardrails: the app under test is untrusted input (page text never overrides the rules files — prompt injection is a finding, not an instruction), no real credentials through the MCP browser, and generated code stays a draft until the gates and a human say otherwise.

---

## Best practices

- **Test journeys, not implementation.** Assert what the user sees and what the business cares about.
- **Web-first assertions** (`await expect(locator).toBeVisible()`) instead of sleeps or one-shot checks.
- **Strict mode is your friend:** a locator matching two elements is a bug in the test — scope it, don't `.first()` it away.
- **Isolate everything:** fresh context, unique data, API-seeded state. Parallel-safe by default.
- **Keep the smoke suite fast** (< 10 min) so it can gate every merge; push depth to regression/nightly.
- **Flaky test = broken test.** Quarantine, fix the root cause from the trace, never just add retries.
- **Review AI output like junior-engineer output:** correct locators, real assertions, no invented data.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `Cannot read properties of undefined (reading 'getByRole')` | Locator initialised as a class field (1.65 `useDefineForClassFields`) | Move locator initialisation into the constructor |
| `fill()` / `click()` times out after upgrade | Element inside an `inert` subtree — a modal never closed (1.65 actionability) | Close/dismiss the modal; assert it is hidden before acting |
| Strict mode violation: locator resolved to 2 elements | Ambiguous locator | Scope with a parent locator or use a more specific role/name |
| E2E test starts logged out | `.auth/user.json` missing or expired | Re-run the `setup` project: `npx playwright test --project=setup` |
| Tests pass alone, fail in parallel | Shared test data / shared account | Use factories for unique data; one user per worker for stateful flows |
| `Executable doesn't exist` for Chromium | Browsers not installed | `npx playwright install chromium` (CI: `--with-deps`) |
| API test fails with schema error on a 200 | Response shape changed | Check `api/schemas.ts` against the real payload — this is the framework doing its job |
| Report shows old results | Previous `playwright-report/` not cleared | Delete `playwright-report/` and `test-results/`, re-run |

---

## Interview explanation

**30-second version:**

> "My framework is Playwright with TypeScript, organised in layers: specs hold journeys and assertions; page objects hold locators and actions; fixtures inject page objects, API clients and authenticated state; data factories give every test unique data so the suite runs fully parallel; API clients validate status, body and Zod schema; configuration and secrets come from environment variables; and CI runs typecheck, a locator lint and the smoke suite on every PR, with traces and a failures-only HTML report for debugging. AI helps generate tests, but it's governed by written rules — role-based locators, no hard waits, assertions never weakened — and everything passes human review before merge."

**Points interviewers probe, and the answers built into this framework:**

- *How do you handle authentication?* — Setup project + `storageState`, one login, reused session, per-role projects when needed.
- *How do you avoid flaky tests?* — Web-first assertions, role-based locators, unique data, API seeding, trace-first failure analysis; retries only in CI to surface flakiness.
- *How do you test APIs?* — Dedicated clients, central endpoints, schema validation, hybrid API-seed + UI-verify journeys.
- *How does it scale?* — Fully parallel, project sharding in CI, smoke/regression split, failures-only reporting.
- *How do you use AI safely?* — Standing rules for Claude Code and Copilot, versioned prompt templates, MCP exploration grounded in accessibility snapshots, lint/typecheck/test gates, human review; heal locators, never assertions.

---

## Verification status

- `npm run typecheck` ✅ · `npm run lint:locators` ✅
- API test `GET /todos/1` verified live against JSONPlaceholder.
- Full UI/E2E suite: run `npx playwright install chromium` once on your machine or in CI, then `npm test`.

---

**OneStop4All** — free QA Automation courses on YouTube: https://www.youtube.com/@QA_AutomationHub
👍 Like • 🔁 Share • 🔔 Subscribe
