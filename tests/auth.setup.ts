/**
 * fixtures/auth.setup.ts — Area 3: centralised authentication.
 *
 * Runs once (the `setup` project in playwright.config.ts), logs in
 * through the real UI, and saves the session to `.auth/user.json`.
 * The `chromium-e2e` project loads that file as `storageState`, so E2E
 * tests start already logged in — no login UI in every test, no
 * duplicated credentials, and the password never appears in a spec.
 */
import { test as setup } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { env } from '../config/env';

const authFile = '.auth/user.json';

setup('authenticate', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(env.username, env.password);
  await page.waitForURL('**/inventory.html');
  await page.context().storageState({ path: authFile });
});
