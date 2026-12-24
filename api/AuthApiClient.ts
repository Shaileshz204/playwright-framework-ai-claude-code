/**
 * api/AuthApiClient.ts — Area 5: auth helper for API tests.
 * Pattern, not a live login: JSONPlaceholder has no auth endpoint, so
 * this shows the shape every real project needs — obtain a token once
 * per worker, attach it as a header, refresh it on 401. Swap the URL
 * and payload for your real auth endpoint; the specs stay unchanged.
 */
import { expect, type APIRequestContext } from '@playwright/test';

export class AuthApiClient {
  private readonly request: APIRequestContext;
  private readonly baseUrl: string;
  private token: string | undefined;

  constructor(request: APIRequestContext, baseUrl: string) {
    this.request = request;
    this.baseUrl = baseUrl;
  }

  /** Logs in and caches the token. Call once per test file (beforeAll). */
  async login(username: string, password: string): Promise<string> {
    const response = await this.request.post(`${this.baseUrl}/login`, {
      data: { username, password },
    });
    expect(response.status()).toBe(200);
    const body = (await response.json()) as { token: string };
    this.token = body.token;
    return this.token;
  }

  authHeaders(): Record<string, string> {
    if (!this.token) throw new Error('AuthApiClient: call login() before making authenticated requests');
    return { Authorization: `Bearer ${this.token}` };
  }
}
