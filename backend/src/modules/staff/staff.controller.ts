import type { Request, Response } from 'express';
import { bodyOf, paramsOf } from '../../middleware/validate.js';
import { audit } from '../audit/audit.repository.js';
import type { CreateStaff, UpdateStaff } from './staff.schemas.js';
import { staffService } from './staff.service.js';

type Id = { id: number };

export const staffController = {
  async list(_req: Request, res: Response) {
    res.json({ items: await staffService.list() });
  },
  async create(req: Request, res: Response) {
    const item = await staffService.create(bodyOf<CreateStaff>(req));
    await audit({ userId: req.user!.id, action: 'staff.create', entity: 'user', entityId: Number(item.id) });
    res.status(201).json({ item });
  },
  async update(req: Request, res: Response) {
    const { id } = paramsOf<Id>(req);
    const item = await staffService.update(id, bodyOf<UpdateStaff>(req));
    await audit({ userId: req.user!.id, action: 'staff.update', entity: 'user', entityId: id });
    res.json({ item });
  },
  async remove(req: Request, res: Response) {
    const { id } = paramsOf<Id>(req);
    await staffService.remove(id, req.user!.id);
    await audit({ userId: req.user!.id, action: 'staff.delete', entity: 'user', entityId: id });
    res.status(204).end();
  },
};
