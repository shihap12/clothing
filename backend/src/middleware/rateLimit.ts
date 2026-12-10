import rateLimit from 'express-rate-limit';
import { isTest } from '../config/env.js';

const message = (msg: string) => ({ error: { code: 'RATE_LIMITED', message: msg } });

/** General API limiter (generous; protects against floods). */
export const apiLimiter = rateLimit({
  windowMs: 60_000,
  limit: isTest ? 10_000 : 600,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: message('طلبات كثيرة، حاول لاحقاً'),
});

/** Auth endpoints limiter (brute-force protection, plus account lockout in the service). */
export const authLimiter = rateLimit({
  windowMs: 15 * 60_000,
  limit: isTest ? 1000 : 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: message('محاولات كثيرة، حاول بعد قليل'),
});

