// The one place the panel talks to its server. Every typed function in
// endpoints.ts is a method and a path; this file decides where the request
// goes. Without VITE_API_URL it goes to the in-memory sample (loaded on first
// use, so its data never weighs on the first page). With it, the same
// requests go to the real API with fetch, and nothing else changes.
//
// The session is an HttpOnly cookie the page cannot read (Laravel Sanctum's
// SPA mode, or any equivalent), so this file holds no token and nothing about
// the session is kept where page scripts can reach it.

export interface ApiRequest {
  method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  path: string;
  query?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
}

export interface ApiResponse {
  status: number;
  body: unknown;
}

export type Transport = (req: ApiRequest) => Promise<ApiResponse>;

/** An error the server explains. `message` is written for people and shown as it is. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields: Record<string, string>;
  constructor(status: number, code: string, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

// The panel's own server by default; VITE_API_URL points it elsewhere.
const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api/admin';
const ORIGIN = new URL(BASE, window.location.origin).origin;

// On every change the CSRF token from the XSRF-TOKEN cookie is sent back,
// fetched once before the first change and again when the server answers 419
// (the token changes with a new session).

function xsrfCookie(): string | null {
  const m = /(?:^|;\s*)XSRF-TOKEN=([^;]+)/.exec(document.cookie);
  return m ? decodeURIComponent(m[1]) : null;
}

let csrfReady: Promise<void> | null = null;
function ensureCsrf(force = false): Promise<void> {
  if (force || !csrfReady || !xsrfCookie()) {
    csrfReady = fetch(`${ORIGIN}/sanctum/csrf-cookie`, { credentials: 'include', headers: { Accept: 'application/json' } }).then(() => undefined);
  }
  return csrfReady;
}

const fetchTransport: Transport = async (req) => {
  const url = new URL(BASE + req.path, window.location.origin);
  for (const [k, v] of Object.entries(req.query ?? {})) if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  const send = async () => {
    const changes = req.method !== 'GET';
    if (changes) await ensureCsrf();
    const token = changes ? xsrfCookie() : null;
    const res = await fetch(url, {
      method: req.method,
      headers: { Accept: 'application/json', ...(req.body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(token ? { 'X-XSRF-TOKEN': token } : {}) },
      body: req.body === undefined ? undefined : JSON.stringify(req.body),
      credentials: 'include',
    });
    // A proxy's HTML error page is not JSON; it is still an answer with a
    // status, and must not surface as "the server could not be reached".
    const text = await res.text();
    try {
      return { status: res.status, body: text ? (JSON.parse(text) as unknown) : null };
    } catch {
      return { status: res.status, body: null };
    }
  };
  const first = await send();
  if (first.status === 419) {
    await ensureCsrf(true);
    return send();
  }
  return first;
};

const transport: Transport = fetchTransport;

let onUnauthorised: ((code: string) => void) | null = null;

/** Called when the server says the session is gone (expired, or signed out elsewhere). */
export function whenUnauthorised(handler: (code: string) => void) {
  onUnauthorised = handler;
}

interface ErrorBody {
  error: { code?: unknown; message?: unknown; fields?: unknown };
}

function isErrorBody(body: unknown): body is ErrorBody {
  return typeof body === 'object' && body !== null && 'error' in body && typeof (body as { error: unknown }).error === 'object' && (body as { error: unknown }).error !== null;
}

export async function request<T>(method: ApiRequest['method'], path: string, options: { query?: ApiRequest['query']; body?: unknown } = {}): Promise<T> {
  let res: ApiResponse;
  try {
    res = await transport({ method, path, query: options.query, body: options.body });
  } catch {
    throw new ApiError(0, 'network', 'The server could not be reached. Check the connection and try again.');
  }
  if (res.status >= 200 && res.status < 300) return res.body as T;
  // The error body crosses a boundary, so each part is checked rather than
  // trusted: a message that is not a string would otherwise be drawn as
  // "[object Object]" in a toast.
  const raw = isErrorBody(res.body) ? res.body.error : {};
  const code = typeof raw.code === 'string' ? raw.code : 'unknown';
  const message = typeof raw.message === 'string' && raw.message ? raw.message : `The server answered ${String(res.status)} without saying why.`;
  const fields = raw.fields && typeof raw.fields === 'object' ? Object.fromEntries(Object.entries(raw.fields).filter((e): e is [string, string] => typeof e[1] === 'string')) : {};
  if (res.status === 401 && !path.includes('/auth/')) onUnauthorised?.(code);
  throw new ApiError(res.status, code, message, fields);
}

/** A field's own message from a refused form, for showing under that field. */
export function fieldError(error: unknown, field: string): string | undefined {
  return error instanceof ApiError ? error.fields[field] : undefined;
}

/**
 * Sends one image as a form upload (the only request that is not JSON) and
 * answers with where it is stored. Errors arrive in the same shape as any
 * other request's, so a refused file is explained the same way.
 */
export async function upload(file: File): Promise<{ path: string; url: string; width: number | null; height: number | null }> {
  const send = async () => {
    await ensureCsrf();
    const token = xsrfCookie();
    const body = new FormData();
    body.append('file', file);
    return fetch(new URL(BASE + '/uploads', window.location.origin), { method: 'POST', body, credentials: 'include', headers: { Accept: 'application/json', ...(token ? { 'X-XSRF-TOKEN': token } : {}) } });
  };
  let res: Response;
  try {
    res = await send();
    if (res.status === 419) {
      await ensureCsrf(true);
      res = await send();
    }
  } catch {
    throw new ApiError(0, 'network', 'The image could not be sent. Check the connection and try again.');
  }
  const text = await res.text();
  let parsed: unknown = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    /* an HTML error page: handled below as an unexplained status */
  }
  if (res.ok) return parsed as { path: string; url: string; width: number | null; height: number | null };
  const raw = isErrorBody(parsed) ? parsed.error : {};
  const fields = raw.fields && typeof raw.fields === 'object' ? Object.fromEntries(Object.entries(raw.fields).filter((e): e is [string, string] => typeof e[1] === 'string')) : {};
  const message = res.status === 413 ? 'That file is too big to upload. Keep images under 6 MB.' : typeof raw.message === 'string' && raw.message ? raw.message : `The server answered ${String(res.status)} without saying why.`;
  throw new ApiError(res.status, typeof raw.code === 'string' ? raw.code : 'unknown', fields.file ?? message, fields);
}

/** Where a stored image is drawn from: bundled files sit at the site root, uploads under /storage. */
export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return path.startsWith('img/') ? `/${path}` : `/storage/${path}`;
}
