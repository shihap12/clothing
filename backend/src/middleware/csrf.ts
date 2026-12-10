import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../core/errors.js';

export const CSRF_COOKIE = 'csrf_token';
export const CSRF_HEADER = 'x-csrf-token';

/**
 * Double-submit CSRF check for cookie-authenticated mutations (refresh/logout).
 * Bearer-token endpoints are not CSRF-able because the token is not ambient.
 */
export function requireCsrf(req: Request, _res: Response, next: NextFunction) {
  const cookie = req.cookies?.[CSRF_COOKIE];
  const header = req.get(CSRF_HEADER);
  if (!cookie || !header || cookie !== header) {
    return next(new AppError(403, 'CSRF', 'طلب غير موثوق'));
  }
  next();
}
