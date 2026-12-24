/**
 * pages/TodoPage.ts — TodoMVC (https://demo.playwright.dev/todomvc).
 * The classic Playwright demo app: add / complete / delete todos.
 */
import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class TodoPage extends BasePage {
  private readonly newTodoInput: Locator;
  private readonly todoItems: Locator;
  private readonly todoCount: Locator;

  constructor(page: Page) {
    super(page);
    this.newTodoInput = page.getByPlaceholder('What needs to be done?');
    this.todoItems = page.getByTestId('todo-item');
    this.todoCount = page.getByTestId('todo-count');
  }

  async goto(): Promise<void> {
    await super.goto('https://demo.playwright.dev/todomvc');
  }

  async addTodo(text: string): Promise<void> {
    await this.newTodoInput.fill(text);
    await this.newTodoInput.press('Enter');
  }

  async completeTodo(text: string): Promise<void> {
    await this.page.getByTestId('todo-item').filter({ hasText: text }).getByRole('checkbox').check();
  }

  async expectTodoVisible(text: string): Promise<void> {
    await expect(this.page.getByTestId('todo-item').filter({ hasText: text })).toBeVisible();
  }

  async expectTodoCount(count: number): Promise<void> {
    await expect(this.todoCount).toContainText(String(count));
  }
}
