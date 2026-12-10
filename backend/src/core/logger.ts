import pino from 'pino';
import { env, isTest } from '../config/env.js';

/**
 * Structured logger. Personal data and image payloads are redacted; request
 * bodies are never logged.
 */
export const logger = pino({
  level: isTest ? 'silent' : env.LOG_LEVEL,
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'res.headers["set-cookie"]',
      '*.password',
      '*.email',
      '*.phone',
      '*.image',
      '*.personImage',
      '*.garmentImage',
    ],
    remove: true,
  },
});
