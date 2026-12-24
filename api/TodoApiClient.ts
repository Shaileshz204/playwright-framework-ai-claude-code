/**
 * api/TodoApiClient.ts — Area 5: reusable API client.
 * Wraps Playwright's APIRequestContext so specs read like business
 * actions (`createTodo`, `getTodo`) instead of raw HTTP calls.
 * Every method validates status AND schema before returning.
 */
import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import { endpoints } from './endpoints';
import { TodoSchema, type Todo } from './schemas';
import type { TodoData } from '../data/factories';

export class TodoApiClient {
  private readonly request: APIRequestContext;
  private readonly baseUrl: string;

  constructor(request: APIRequestContext, baseUrl: string) {
    this.request = request;
    this.baseUrl = baseUrl;
  }

  async dispose(): Promise<void> {
    await this.request.dispose();
  }

  private async expectOk(response: APIResponse, status = 200): Promise<unknown> {
    expect(response.status()).toBe(status);
    return response.json();
  }

  async getTodo(id: number): Promise<Todo> {
    const response = await this.request.get(`${this.baseUrl}${endpoints.todoById(id)}`);
    return TodoSchema.parse(await this.expectOk(response));
  }

  async createTodo(data: TodoData): Promise<Todo> {
    const response = await this.request.post(`${this.baseUrl}${endpoints.todos}`, { data });
    return TodoSchema.parse(await this.expectOk(response, 201));
  }

  async deleteTodo(id: number): Promise<void> {
    const response = await this.request.delete(`${this.baseUrl}${endpoints.todoById(id)}`);
    expect(response.status()).toBe(200);
  }
}
