/**
 * tests/ui/todo.spec.ts — TodoMVC UI tests (Area 1).
 * Shows the second demo app and the data-factory pattern in a UI test:
 * every todo title is unique, so parallel workers never interfere.
 */
import { test } from '../../fixtures/baseFixtures';
import { makeTodo } from '../../data/factories';

test.describe('TodoMVC', () => {
  test('user can add a todo and it appears in the list', async ({ todoPage }) => {
    const todo = makeTodo();
    await todoPage.goto();
    await todoPage.addTodo(todo.title);
    await todoPage.expectTodoVisible(todo.title);
    await todoPage.expectTodoCount(1);
  });

  test('user can complete a todo', async ({ todoPage }) => {
    const todo = makeTodo();
    await todoPage.goto();
    await todoPage.addTodo(todo.title);
    await todoPage.completeTodo(todo.title);
    await todoPage.expectTodoCount(0);
  });
});
