import type { Request, Response } from 'express';
import { bodyOf, paramsOf } from '../../middleware/validate.js';
import { audit } from '../audit/audit.repository.js';
import type { CategoryBody } from './categories.schemas.js';
import { categoriesService } from './categories.service.js';

type Id = { id: number };

export const categoriesController = {
  async publicList(_req: Request, res: Response) {
    res.json({ items: await categoriesService.list(true) });
  },
  async adminList(_req: Request, res: Response) {
    res.json({ items: await categoriesService.list(false) });
  },
  async create(req: Request, res: Response) {
    const item = await categoriesService.create(bodyOf<CategoryBody>(req));
    await audit({ userId: req.user!.id, action: 'category.create', entity: 'category', entityId: item.id });
    res.status(201).json({ item });
  },
  async update(req: Request, res: Response) {
    const { id } = paramsOf<Id>(req);
    const item = await categoriesService.update(id, bodyOf<CategoryBody>(req));
    await audit({ userId: req.user!.id, action: 'category.update', entity: 'category', entityId: id });
    res.json({ item });
  },
  async remove(req: Request, res: Response) {
    const { id } = paramsOf<Id>(req);
    await categoriesService.remove(id);
    await audit({ userId: req.user!.id, action: 'category.delete', entity: 'category', entityId: id });
    res.status(204).end();
  },
};
