import { env } from '@/core/config/env';
import type { ApiErrorShape } from './types';

type RequestMethod = 'GET' | 'POST' | 'DELETE';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function request<TResponse>(
  path: string,
  options: {
    method?: RequestMethod;
    headers?: Record<string, string>;
    body?: unknown;
    timeoutMs?: number;
  } = {}
): Promise<TResponse> {
  const { method = 'GET', headers = {}, body, timeoutMs = 15000 } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${env.apiBaseUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const isJson = response.headers.get('content-type')?.includes('application/json');
    const data = isJson ? ((await response.json()) as TResponse & ApiErrorShape) : ({} as TResponse);

    if (!response.ok) {
      const message =
        (data as ApiErrorShape).error ||
        (data as ApiErrorShape).reason ||
        (data as ApiErrorShape).message ||
        `Request failed with status ${response.status}`;
      throw new ApiError(message, response.status);
    }

    return data as TResponse;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError('Request timed out. Please try again.', 408);
    }

    throw new ApiError('Network error. Check internet connection and retry.', 0);
  } finally {
    clearTimeout(timeoutId);
  }
}
