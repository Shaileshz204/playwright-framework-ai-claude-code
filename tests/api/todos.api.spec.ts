/**
 * tests/api/todos.api.spec.ts — API tests (Area 1 + Area 5).
 * No page, no browser UI: the `request` fixture + TodoApiClient do the
 * work. Status, body AND schema are validated inside the client.
 */
import { test, expect } from '../../fixtures/baseFixtures';
import { makeTodo } from '../../data/factories';

test.describe('Todos API @smoke', () => {
  test('GET /todos/1 returns a valid todo', async ({ todoApi }) => {
    const todo = await todoApi.getTodo(1);
    expect(todo.id).toBe(1);
    expect(todo.title.length).toBeGreaterThan(0);
    expect(typeof todo.completed).toBe('boolean');
  });

  test('POST /todos creates a todo with a unique title', async ({ todoApi }) => {
    const data = makeTodo({ completed: false });
    const created = await todoApi.createTodo(data);
    expect(created.title).toBe(data.title);
    expect(created.userId).toBe(data.userId);
    expect(created.id).toBeGreaterThan(0);
  });
});
