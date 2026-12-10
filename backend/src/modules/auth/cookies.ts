import type { Response } from 'express';
import { env } from '../../config/env.js';
import { randomToken } from '../../core/crypto.js';
import { CSRF_COOKIE } from '../../middleware/csrf.js';

export const REFRESH_COOKIE = 'refresh_token';
const base = { sameSite: 'lax' as const, secure: env.COOKIE_SECURE };
/** The refresh token is only ever sent to the auth endpoints. */
const refreshOpts = { ...base, httpOnly: true, path: '/api/auth' };
/** The CSRF token must be readable by the SPA on every page (double-submit). */
const csrfOpts = { ...base, httpOnly: false, path: '/' };

export function setAuthCookies(res: Response, refreshToken: string) {
  const maxAge = env.REFRESH_TTL_DAYS * 86_400_000;
  res.cookie(REFRESH_COOKIE, refreshToken, { ...refreshOpts, maxAge });
  res.cookie(CSRF_COOKIE, randomToken(16), { ...csrfOpts, maxAge });
}

export function clearAuthCookies(res: Response) {
  res.clearCookie(REFRESH_COOKIE, refreshOpts);
  res.clearCookie(CSRF_COOKIE, csrfOpts);
}
