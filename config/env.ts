/**
 * config/env.ts — Area 6 of the framework: environment & secrets.
 *
 * Rule: every URL / credential comes from here, never hard-coded in a
 * test or a page object. Secrets come from process.env (CI secrets or a
 * local .env that is git-ignored). .env.example documents the keys.
 */
import 'dotenv/config';

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) throw new Error(`Missing required env var ${name} — see .env.example`);
  return value;
}

export const env = {
  baseUrl: required('BASE_URL', 'https://www.saucedemo.com'),
  todoUrl: required('TODO_URL', 'https://demo.playwright.dev/todomvc'),
  apiBaseUrl: required('API_BASE_URL', 'https://jsonplaceholder.typicode.com'),
  username: required('TEST_USERNAME', 'standard_user'),
  password: required('TEST_PASSWORD', 'secret_sauce'),
  ci: process.env.CI === 'true',
} as const;

export type Env = typeof env;
