import type { NextFunction, Request, Response } from 'express';
import { forbidden, unauthorized } from '../core/errors.js';
import type { Role } from '../modules/auth/auth.types.js';
import { verifyAccessToken } from '../modules/auth/tokens.js';

function readBearer(req: Request): string | null {
  const h = req.headers.authorization;
  return h?.startsWith('Bearer ') ? h.slice(7) : null;
}

/** Attaches `req.user` when a valid access token is present; never rejects. */
export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const token = readBearer(req);
  if (token) {
    const user = verifyAccessToken(token);
    if (user) req.user = user;
  }
  next();
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = readBearer(req);
  const user = token ? verifyAccessToken(token) : null;
  if (!user) return next(unauthorized());
  req.user = user;
  next();
}

/** Role-based access control. Use after `requireAuth`. */
export const requireRole =
  (...roles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(unauthorized());
    if (!roles.includes(req.user.role)) return next(forbidden());
    next();
  };

/** Staff may read; only the owner may mutate. */
export function ownerWritesStaffReads(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) return next(unauthorized());
  if (req.user.role === 'owner') return next();
  if (req.user.role === 'staff' && req.method === 'GET') return next();
  next(forbidden());
}

export const requireAdmin = [requireAuth, requireRole('owner', 'staff')];
export const requireOwner = [requireAuth, requireRole('owner')];
