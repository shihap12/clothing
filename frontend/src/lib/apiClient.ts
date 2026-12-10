import { ApiError } from './apiError';
import { readCookie } from './cookies';

/**
 * Thin fetch wrapper: JSON in/out, bearer access token, automatic one-shot
 * refresh on 401 (refresh token lives in an httpOnly cookie, CSRF double-submit).
 */
type TokenGetter = () => string | null;
type RefreshHandler = () => Promise<string | null>;

let getToken: TokenGetter = () => null;
let onUnauthorized: RefreshHandler = async () => null;

export function configureApiClient(opts: { getToken: TokenGetter; refresh: RefreshHandler }) {
  getToken = opts.getToken;
  onUnauthorized = opts.refresh;
}

export interface RequestOptions {
  method?: string;
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  raw?: boolean;
  skipRefresh?: boolean;
}

function buildUrl(path: string, query?: RequestOptions['query']) {
  const url = new URL(`/api${path}`, window.location.origin);
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  }
  return url.toString();
}

async function send(path: string, opts: RequestOptions, token: string | null): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json', ...opts.headers };
  const isForm = opts.body instanceof FormData;
  if (opts.body !== undefined && !isForm) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const csrf = readCookie('csrf_token');
  if (csrf) headers['X-CSRF-Token'] = csrf;
  return fetch(buildUrl(path, opts.query), {
    method: opts.method ?? (opts.body !== undefined ? 'POST' : 'GET'),
    headers,
    body: opts.body === undefined ? undefined : isForm ? (opts.body as FormData) : JSON.stringify(opts.body),
    credentials: 'same-origin',
    signal: opts.signal,
  });
}

async function toError(res: Response): Promise<ApiError> {
  const json = await res.json().catch(() => null);
  const e = json?.error;
  return new ApiError(res.status, e?.code ?? 'HTTP_ERROR', e?.message ?? 'حدث خطأ في الاتصال', e?.details);
}

export async function apiRequest<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  let res: Response;
  try {
    res = await send(path, opts, getToken());
    if (res.status === 401 && !opts.skipRefresh) {
      const fresh = await onUnauthorized();
      if (fresh) res = await send(path, opts, fresh);
    }
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw new ApiError(0, 'NETWORK', 'تعذّر الاتصال بالخادم');
  }
  if (!res.ok) throw await toError(res);
  if (opts.raw) return res as unknown as T;
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  get: <T>(path: string, query?: RequestOptions['query'], signal?: AbortSignal) => apiRequest<T>(path, { query, signal }),
  post: <T>(path: string, body?: unknown) => apiRequest<T>(path, { method: 'POST', body: body ?? {} }),
  put: <T>(path: string, body?: unknown) => apiRequest<T>(path, { method: 'PUT', body: body ?? {} }),
  del: <T = void>(path: string) => apiRequest<T>(path, { method: 'DELETE' }),
};
