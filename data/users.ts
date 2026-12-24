/**
 * data/users.ts — named test accounts (roles, not people).
 * Passwords come from env, never from this file.
 */
import { env } from '../config/env';

export const users = {
  standard: { username: env.username, password: env.password },
  lockedOut: { username: 'locked_out_user', password: env.password },
  problem: { username: 'problem_user', password: env.password },
} as const;
