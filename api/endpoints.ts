/** api/endpoints.ts — one place for every API path. No URLs in specs. */
export const endpoints = {
  todos: '/todos',
  todoById: (id: number | string) => `/todos/${id}`,
  users: '/users',
  userById: (id: number | string) => `/users/${id}`,
} as const;
