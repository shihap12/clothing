import type { Request, Response } from 'express';
import { statsService } from './stats.service.js';

export const statsController = {
  async dashboard(_req: Request, res: Response) {
    res.json({ stats: await statsService.dashboard() });
  },
};
