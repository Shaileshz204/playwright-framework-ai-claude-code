/**
 * data/factories.ts — Area 4: test-data factories.
 *
 * Post rules enforced here:
 *  - Every generated value is UNIQUE per test run (timestamp + random
 *    suffix), so parallel workers never collide on the same record.
 *  - No shared mutable data between tests: factories return fresh
 *    objects; nothing is imported as a shared constant and mutated.
 *  - Deterministic when you need it: pass a `seed` and the factory
 *    returns the same values — useful for reproducing a failure.
 */
import { randomUUID } from 'node:crypto';

export interface TodoData {
  title: string;
  userId: number;
  completed: boolean;
}

export interface UserData {
  username: string;
  email: string;
  password: string;
}

function uniqueSuffix(): string {
  return `${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`;
}

export function makeTodo(overrides: Partial<TodoData> = {}): TodoData {
  return {
    title: `Todo ${uniqueSuffix()}`,
    userId: 1,
    completed: false,
    ...overrides,
  };
}

export function makeUser(overrides: Partial<UserData> = {}): UserData {
  const id = uniqueSuffix();
  return {
    username: `user_${id}`,
    email: `user_${id}@example.test`,
    password: `Pass!${id}`,
    ...overrides,
  };
}

/** Seeded (deterministic) variant — same seed, same data, every run. */
export function makeTodoSeeded(seed: string): TodoData {
  return { title: `Todo-seed-${seed}`, userId: 1, completed: false };
}
