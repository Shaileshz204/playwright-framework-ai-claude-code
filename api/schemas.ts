/**
 * api/schemas.ts — Area 5: response schemas (zod).
 * Status + body + schema are all validated: a 200 with the wrong
 * shape still fails the test, which is the whole point of schema checks.
 */
import { z } from 'zod';

export const TodoSchema = z.object({
  userId: z.number(),
  id: z.number(),
  title: z.string(),
  completed: z.boolean(),
});

export const UserSchema = z.object({
  id: z.number(),
  name: z.string(),
  username: z.string(),
  email: z.string().email(),
});

export type Todo = z.infer<typeof TodoSchema>;
export type User = z.infer<typeof UserSchema>;
