const BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/+$/, '');
const TIMEOUT_MS = 30_000;

export class ApiError extends Error {
  constructor(
    message: string,
    /** HTTP status, or 0 when no answer came back from the server. */
    readonly status: number,
    /** The server's error code, or '' when it sent none. */
    readonly code = '',
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type Options = { body?: object; token?: string };

async function request<T>(
  method: 'GET' | 'POST',
  path: string,
  options: Options = {},
): Promise<T> {
  if (!BASE_URL) {
    throw new ApiError('The server address is not set. Add EXPO_PUBLIC_API_URL to .env.', 0);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(BASE_URL + path, {
      method,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : null),
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : null),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || data?.success !== true) {
      throw new ApiError(
        data?.error || `The server could not complete the request (${response.status}).`,
        response.status,
        typeof data?.code === 'string' ? data.code : '',
      );
    }
    return data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Could not reach the server. Check the connection and try again.', 0);
  } finally {
    clearTimeout(timer);
  }
}

export const get = <T>(path: string, options?: Options) => request<T>('GET', path, options);
export const post = <T>(path: string, options?: Options) => request<T>('POST', path, options);

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

/** Photo fields can be a server path, a data URI or empty. */
export function photoUri(value: string | null | undefined): string | null {
  if (!value) return null;
  return value.startsWith('/') ? BASE_URL + value : value;
}
