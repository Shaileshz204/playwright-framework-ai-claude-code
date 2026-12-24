/**
 * tests/ui/login.spec.ts — UI journey tests (Area 1).
 * Business logic lives in the page object; the spec only drives the
 * journey and asserts. Tags: @smoke runs in the fast pre-merge check.
 */
import { test, expect } from '../../fixtures/baseFixtures';
import { users } from '../../data/users';

test.describe('Login @smoke', () => {
  test('standard user can log in and sees the product list', async ({ loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(users.standard.username, users.standard.password);
    await inventoryPage.expectLoaded();
  });

  test('locked-out user sees an error, not the product list', async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.login(users.lockedOut.username, users.lockedOut.password);
    expect(await loginPage.getErrorText()).toContain('locked out');
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('empty credentials show a validation error', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login('', '');
    expect(await loginPage.getErrorText()).toContain('Username is required');
  });
});
