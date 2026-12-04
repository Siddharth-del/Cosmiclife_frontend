import axios, { AxiosError } from 'axios';
import { API_BASE_URL } from '@/utils/env';

declare module 'axios' {
  interface AxiosRequestConfig {
    /** Don't fire the global "session expired" handler for this request. */
    skipAuthRedirect?: boolean;
  }
}

/**
 * One error type for the whole UI. The backend answers errors in three shapes:
 *   { message, status:false }                      (APIException / ResourceNotFound / signin)
 *   { <field>: "<validation message>", ... }       (MethodArgumentNotValidException)
 *   { status, error, message, path }               (401 entry point, 409 conflict, Spring defaults)
 */
export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;
  isNetwork: boolean;

  constructor(message: string, status: number, opts: { fieldErrors?: Record<string, string>; isNetwork?: boolean } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = opts.fieldErrors;
    this.isNetwork = opts.isNetwork ?? false;
  }
}

const FALLBACKS: Record<number, string> = {
  400: 'Something in that request was not valid',
  401: 'Please sign in to continue',
  403: 'You do not have access to this',
  404: 'We could not find that',
  409: 'That conflicts with something that already exists',
};

function messageFromBody(data: unknown): { message?: string; fieldErrors?: Record<string, string> } {
  if (typeof data === 'string') return { message: data.trim() || undefined };
  if (!data || typeof data !== 'object') return {};
  const body = data as Record<string, unknown>;
  if (typeof body.message === 'string' && body.message.trim()) return { message: body.message };

  // Validation map: every value is a string and none of the "envelope" keys are present.
  const entries = Object.entries(body).filter(([, v]) => typeof v === 'string') as Array<[string, string]>;
  const envelope = ['status', 'error', 'path', 'timestamp', 'message'];
  if (entries.length && !entries.some(([k]) => envelope.includes(k))) {
    const fieldErrors = Object.fromEntries(entries);
    return { message: entries[0][1], fieldErrors };
  }
  if (typeof body.error === 'string') return { message: body.error };
  return {};
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      const timedOut = error.code === 'ECONNABORTED';
      return new ApiError(
        timedOut
          ? 'The server took too long to respond. Please try again.'
          : 'Could not reach the server. Check your connection and try again.',
        0,
        { isNetwork: true },
      );
    }
    const { status, data } = error.response;
    const parsed = messageFromBody(data);
    const fallback = status >= 500 ? 'Something went wrong on our side. Please try again.' : FALLBACKS[status];
    return new ApiError(parsed.message ?? fallback ?? 'Request failed', status, { fieldErrors: parsed.fieldErrors });
  }
  return new ApiError(error instanceof Error ? error.message : 'Unexpected error', 0);
}

export const http = axios.create({
  baseURL: API_BASE_URL,
  // The JWT lives in an HttpOnly cookie, so every request must carry credentials.
  withCredentials: true,
  timeout: 20000,
  headers: { Accept: 'application/json' },
});

let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

async function readBlobBody(error: AxiosError): Promise<AxiosError> {
  const data = error.response?.data;
  if (data instanceof Blob && error.response) {
    try {
      const text = await data.text();
      try {
        error.response.data = JSON.parse(text);
      } catch {
        error.response.data = text;
      }
    } catch {
      /* leave as is */
    }
  }
  return error;
}

http.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    const prepared = axios.isAxiosError(error) ? await readBlobBody(error) : error;
    const apiError = toApiError(prepared);
    const skip = axios.isAxiosError(prepared) && prepared.config?.skipAuthRedirect;
    if (apiError.status === 401 && !skip) onUnauthorized?.();
    return Promise.reject(apiError);
  },
);
