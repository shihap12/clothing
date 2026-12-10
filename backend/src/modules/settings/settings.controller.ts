import type { Request, Response } from 'express';
import { bodyOf } from '../../middleware/validate.js';
import { audit } from '../audit/audit.repository.js';
import type { SettingsUpdate } from './settings.schemas.js';
import { settingsService } from './settings.service.js';

export const settingsController = {
  async publicSettings(_req: Request, res: Response) {
    res.json({ settings: await settingsService.getPublic() });
  },
  async adminGet(_req: Request, res: Response) {
    res.json({ settings: await settingsService.get() });
  },
  async adminUpdate(req: Request, res: Response) {
    const body = bodyOf<SettingsUpdate>(req);
    const settings = await settingsService.update(body);
    await audit({ userId: req.user!.id, action: 'settings.update', entity: 'settings', meta: { keys: Object.keys(body) } });
    res.json({ settings });
  },
};
