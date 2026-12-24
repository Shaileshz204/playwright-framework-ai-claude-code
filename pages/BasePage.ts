/**
 * pages/BasePage.ts — every page object extends this.
 *
 * ⚠️ Playwright 1.65 trap: `useDefineForClassFields` is now on by
 * default for ES2022+. A field like
 *   readonly submit = this.page.getByRole('button', { name: 'Login' })
 * runs BEFORE the constructor body, so `this.page` is still undefined
 * and construction throws `TypeError: Cannot read properties of
 * undefined (reading 'getByRole')`.
 * Fix used everywhere in this framework: initialise locators INSIDE the
 * constructor (or use a lazy getter). Never a field initialiser that
 * touches `this.page`.
 */
import { expect, type Locator, type Page } from '@playwright/test';

export class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(pathOrUrl: string): Promise<void> {
    await this.page.goto(pathOrUrl);
  }

  async expectHeading(text: string): Promise<void> {
    await expect(this.page.getByRole('heading', { name: text })).toBeVisible();
  }

  protected textLocator(text: string): Locator {
    return this.page.getByText(text, { exact: true });
  }
}
