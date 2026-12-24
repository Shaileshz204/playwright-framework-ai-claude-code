/**
 * fixtures/baseFixtures.ts — Area 3: reusable fixtures.
 *
 * `test` here is the extended test object every spec imports.
 * It adds:
 *  - `loginPage` / `inventoryPage` / `todoPage` — page objects, fresh
 *    per test (each test already gets a fresh context + page).
 *  - `todoApi` — the API client, built on Playwright's request fixture.
 *  - `authenticatedPage` — a page already logged in via storage state
 *    (see fixtures/auth.setup.ts); E2E specs use it to skip the login UI.
 *
 * Cleanup: Playwright closes the context automatically after each test;
 * the `todoApi` fixture disposes its request context explicitly.
 */
import { test as base, type APIRequestContext } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { TodoPage } from '../pages/TodoPage';
import { TodoApiClient } from '../api/TodoApiClient';
import { env } from '../config/env';

type Fixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  todoPage: TodoPage;
  todoApi: TodoApiClient;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  todoPage: async ({ page }, use) => {
    await use(new TodoPage(page));
  },
  todoApi: async ({ request }, use) => {
    const client = new TodoApiClient(request, env.apiBaseUrl);
    await use(client);
    await client.dispose();
  },
});

export { expect } from '@playwright/test';
export type { APIRequestContext };
