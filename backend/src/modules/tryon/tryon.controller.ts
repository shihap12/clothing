import type { Request, Response } from 'express';
import { AppError } from '../../core/errors.js';
import { bodyOf, queryOf } from '../../middleware/validate.js';
import type { ImageBody, UsageQuery } from './tryon.schemas.js';
import { tryonService } from './tryon.service.js';
import { usageRepo } from './usage.repository.js';

const visitorId = (req: Request) => req.get('x-session-id')?.slice(0, 128) || req.ip || 'unknown';

export const tryonController = {
  async status(req: Request, res: Response) {
    res.set('Cache-Control', 'no-store').json(await tryonService.status(visitorId(req), req.ip ?? 'unknown'));
  },

  async generate(req: Request, res: Response) {
    if (!req.file?.buffer) throw new AppError(400, 'PERSON_IMAGE_REQUIRED', 'ارفع صورة واضحة للشخص أولاً');
    const image = await tryonService.generate({
      ...bodyOf<ImageBody>(req),
      personImage: req.file.buffer,
      ip: req.ip ?? 'unknown',
      visitorId: visitorId(req),
    });
    res
      .status(200)
      .set({
        'Cache-Control': 'no-store, private',
        'Content-Type': 'image/jpeg',
        'X-Content-Type-Options': 'nosniff',
      })
      .send(image);
  },

  async adminGenerate(req: Request, res: Response) {
    if (!req.file?.buffer) throw new AppError(400, 'PERSON_IMAGE_REQUIRED', 'ارفع صورة واضحة للشخص أولاً');
    const image = await tryonService.generate({
      ...bodyOf<ImageBody>(req),
      personImage: req.file.buffer,
      ip: req.ip ?? 'unknown',
      visitorId: visitorId(req),
      allowUnpublished: true,
    });
    res
      .status(200)
      .set({
        'Cache-Control': 'no-store, private',
        'Content-Type': 'image/jpeg',
        'X-Content-Type-Options': 'nosniff',
      })
      .send(image);
  },

  async usage(req: Request, res: Response) {
    const { from, to } = queryOf<UsageQuery>(req);
    const end = to ?? new Date();
    const start = from ?? new Date(end.getTime() - 30 * 86_400_000);
    res.json(await usageRepo.report(start, end));
  },
};
