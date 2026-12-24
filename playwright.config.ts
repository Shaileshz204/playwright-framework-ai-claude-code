/**
 * playwright.config.ts — Area 8 (CI/reporting) + Area 6 (env wiring).
 *
 * Playwright 1.65.0 notes baked in:
 * - `failures` reporter: in CI the console shows failures + successful
 *   retries as they happen, with no progress noise.
 * - HTML reporter `onlyFailures: true`: the report contains only
 *   unexpected / flaky / interrupted tests, so triage starts at failures.
 * - Actions wait for "not inert" (1.65 actionability) — a fill() that
 *   times out after the upgrade usually means a modal never closed.
 */
import { defineConfig, devices } from '@playwright/test';
import { env } from './config/env';

const isCI = env.ci;

// Optional: point at a system Chrome/Chromium instead of Playwright's
// bundled browser, e.g. CHROME_EXECUTABLE_PATH=/usr/bin/chromium.
// Leave unset to use `npx playwright install chromium`.
const chromeExecutable = process.env.CHROME_EXECUTABLE_PATH;

// Sandbox/CI environments that only allow egress through a proxy:
// Playwright's browser contexts AND its APIRequestContext both honour
// `use.proxy`. Picked up from the environment when set; absent on a
// normal machine, where direct connections just work.
const proxyServer = process.env.HTTPS_PROXY || process.env.https_proxy;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: isCI
    ? [['failures'], ['html', { open: 'never', onlyFailures: true }], ['list']]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    ...(chromeExecutable ? { launchOptions: { executablePath: chromeExecutable } } : {}),
    ...(proxyServer ? { proxy: { server: proxyServer } } : {}),
    baseURL: env.baseUrl,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    // Runs once: logs in through the UI and saves .auth/user.json.
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'chromium-ui',
      use: { ...devices['Desktop Chrome'] },
      testMatch: /tests\/ui\/.*\.spec\.ts/,
    },
    {
      name: 'chromium-api',
      use: { ...devices['Desktop Chrome'] },
      testMatch: /tests\/api\/.*\.spec\.ts/,
    },
    {
      name: 'chromium-e2e',
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.auth/user.json',
      },
      dependencies: ['setup'],
      testMatch: /tests\/e2e\/.*\.spec\.ts/,
    },
  ],
});
