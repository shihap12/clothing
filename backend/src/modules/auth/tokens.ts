import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import type { AuthUser, Role } from './auth.types.js';

export function signAccessToken(user: AuthUser): string {
  return jwt.sign({ role: user.role }, env.JWT_ACCESS_SECRET, {
    subject: String(user.id),
    expiresIn: env.JWT_ACCESS_TTL_SEC,
    algorithm: 'HS256',
  });
}

export function verifyAccessToken(token: string): AuthUser | null {
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET, { algorithms: ['HS256'] }) as jwt.JwtPayload;
    return { id: Number(payload.sub), role: payload.role as Role };
  } catch {
    return null;
  }
}
