import express from 'express';
import { uploadRoot } from './adapters/storage/index.js';

/**
 * Serves uploaded files read-only from a separate path. Uploads are never
 * executed: no directory listing, nosniff, and a strict CSP sandbox.
 */
export const uploadsStatic = [
  (_req: express.Request, res: express.Response, next: express.NextFunction) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; img-src 'self'; sandbox",
      'Cross-Origin-Resource-Policy': 'cross-origin',
    });
    next();
  },
  express.static(uploadRoot, {
    index: false,
    dotfiles: 'deny',
    maxAge: 0,
    immutable: false,
    setHeaders: (res, filePath) => {
      if (!/\.(png|jpe?g|webp)$/i.test(filePath)) res.status(404);
    },
  }),
];
