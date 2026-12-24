/**
 * tests/e2e/purchase.e2e.spec.ts — full business journey (Area 1).
 * Starts already logged in: the `setup` project saved the session to
 * `.auth/user.json` and this project loads it as `storageState`.
 * Journey: inventory → add item → cart → (checkout steps live in the
 * page objects; the spec only asserts the journey outcome).
 */
import { test, expect } from '../../fixtures/baseFixtures';

test.describe('Purchase journey @smoke', () => {
  test('logged-in user can add a backpack to the cart', async ({ inventoryPage, page }) => {
    await inventoryPage.goto('/inventory.html');
    await inventoryPage.expectLoaded();
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.expectCartCount(1);
    await inventoryPage.openCart();
    await expect(page.getByText('Sauce Labs Backpack')).toBeVisible();
  });
});
