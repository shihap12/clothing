import type { AuthUser } from '../modules/auth/auth.types.js';

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      /** Parsed and validated inputs set by the `validate` middleware. */
      valid?: { body?: unknown; query?: unknown; params?: unknown };
    }
  }
}

export {};
