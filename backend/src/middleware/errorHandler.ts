import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { isProd } from '../config/env.js';
import { AppError } from '../core/errors.js';
import { logger } from '../core/logger.js';

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'المسار غير موجود' } });
}

/** Centralized error handler: never leaks stack traces outside development. */
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message, details: err.details } });
    return;
  }
  if (err instanceof multer.MulterError) {
    const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    res.status(status).json({ error: { code: 'UPLOAD_ERROR', message: 'الملف المرفوع غير مقبول' } });
    return;
  }
  const e = err as { type?: string; status?: number };
  if (e?.type === 'entity.too.large') {
    res.status(413).json({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'حجم الطلب كبير جداً' } });
    return;
  }
  if (e?.type === 'entity.parse.failed') {
    res.status(400).json({ error: { code: 'BAD_JSON', message: 'صيغة البيانات غير صحيحة' } });
    return;
  }
  logger.error({ err, path: req.path }, 'unhandled error');
  res.status(500).json({
    error: {
      code: 'INTERNAL',
      message: 'حدث خطأ غير متوقع',
      ...(isProd ? {} : { details: (err as Error)?.message }),
    },
  });
}
