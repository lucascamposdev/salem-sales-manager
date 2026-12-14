import type { APIResponse } from "playwright";

const MAX_ATTEMPTS = 10;
const RETRY_DELAY_MS = 1500;

export class HttpStatusError extends Error {
  constructor(public readonly status: number, url: string) {
    super(`HTTP ${status} em ${url}`);
  }
}

export function isRetryable(error: unknown): boolean {
  if (error instanceof HttpStatusError) {
    return error.status === 401 || error.status >= 500;
  }
  return true;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function requestWithRetry(perform: () => Promise<APIResponse>, describeUrl: string): Promise<APIResponse> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const response = await perform();
      if (!response.ok()) {
        throw new HttpStatusError(response.status(), describeUrl);
      }
      return response;
    } catch (error) {
      lastError = error;
      if (!isRetryable(error) || attempt === MAX_ATTEMPTS) {
        throw error;
      }
      console.error(
        `[http-retry] tentativa ${attempt}/${MAX_ATTEMPTS} falhou em ${describeUrl}, tentando novamente:`,
        error,
      );
      await delay(RETRY_DELAY_MS);
    }
  }

  throw lastError;
}

export async function requestJson<T>(perform: () => Promise<APIResponse>, describeUrl: string): Promise<T> {
  const response = await requestWithRetry(perform, describeUrl);
  return (await response.json()) as T;
}

export async function requestOk(perform: () => Promise<APIResponse>, describeUrl: string): Promise<void> {
  await requestWithRetry(perform, describeUrl);
}

const FOREVER_RETRY_BASE_DELAY_MS = 1500;
const FOREVER_RETRY_MAX_DELAY_MS = 15000;

export async function retryForever<T>(
  operation: () => Promise<T>,
  onRetry?: (attempt: number, error: unknown) => void,
): Promise<T> {
  let attempt = 0;
  for (;;) {
    try {
      return await operation();
    } catch (error) {
      if (!isRetryable(error)) {
        throw error;
      }
      attempt += 1;
      console.error(`[retryForever] tentativa ${attempt} falhou, tentando novamente:`, error);
      onRetry?.(attempt, error);
      await delay(Math.min(FOREVER_RETRY_BASE_DELAY_MS * attempt, FOREVER_RETRY_MAX_DELAY_MS));
    }
  }
}
