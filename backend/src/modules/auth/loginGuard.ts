import { env } from '../../config/env.js';

interface Entry {
  failures: number;
  lockedUntil: number;
}

/** In-memory brute-force guard (temporary lockout per email). Fine for a single local process. */
const attempts = new Map<string, Entry>();

export const loginGuard = {
  isLocked(key: string): boolean {
    const e = attempts.get(key);
    return Boolean(e && e.lockedUntil > Date.now());
  },
  fail(key: string): void {
    const e = attempts.get(key) ?? { failures: 0, lockedUntil: 0 };
    e.failures += 1;
    if (e.failures >= env.LOGIN_MAX_ATTEMPTS) {
      e.lockedUntil = Date.now() + env.LOGIN_LOCKOUT_MIN * 60_000;
      e.failures = 0;
    }
    attempts.set(key, e);
  },
  succeed(key: string): void {
    attempts.delete(key);
  },
  reset(): void {
    attempts.clear();
  },
};
