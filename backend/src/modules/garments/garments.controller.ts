import type { Request, Response } from 'express';
import { badRequest } from '../../core/errors.js';
import { bodyOf, paramsOf } from '../../middleware/validate.js';
import { audit } from '../audit/audit.repository.js';
import type { UploadBody } from './garments.schemas.js';
import { garmentsService as svc } from './garments.service.js';

type Id = { id: number };
const log = (req: Request, action: string, entityId: number, meta?: Record<string, unknown>) =>
  audit({ userId: req.user!.id, action, entity: 'garment', entityId, meta });

export const garmentsController = {
  async upload(req: Request, res: Response) {
    if (!req.file) throw badRequest('لم يتم اختيار صورة');
    const { id: productId } = paramsOf<Id>(req);
    const garment = await svc.upload(productId, req.file, bodyOf<UploadBody>(req));
    await log(req, 'garment.upload', garment.id, { productId });
    res.status(201).json({ garment });
  },
  async get(req: Request, res: Response) {
    res.json({ garment: await svc.get(paramsOf<Id>(req).id) });
  },
  async approve(req: Request, res: Response) {
    const { id } = paramsOf<Id>(req);
    const garment = await svc.approve(id, req.user!.id);
    await log(req, 'garment.approve', id);
    res.json({ garment });
  },
  async reject(req: Request, res: Response) {
    const { id } = paramsOf<Id>(req);
    const garment = await svc.reject(id);
    await log(req, 'garment.reject', id);
    res.json({ garment });
  },
  async unapprove(req: Request, res: Response) {
    const { id } = paramsOf<Id>(req);
    const garment = await svc.unapprove(id);
    await log(req, 'garment.unapprove', id);
    res.json({ garment });
  },
  async remove(req: Request, res: Response) {
    const { id } = paramsOf<Id>(req);
    await svc.remove(id);
    await log(req, 'garment.delete', id);
    res.status(204).end();
  },
};
