import type { Request, Response } from 'express';
import { bodyOf, paramsOf, queryOf } from '../../middleware/validate.js';
import { audit } from '../audit/audit.repository.js';
import { toOrderSummary } from './orders.mapper.js';
import { ordersRepo } from './orders.repository.js';
import type { AdminOrdersQuery, CreateOrderInput, OrderStatus } from './orders.schemas.js';
import { ordersService as svc } from './orders.service.js';

type Id = { id: number };

export const ordersController = {
  async create(req: Request, res: Response) {
    res.status(201).json(await svc.create(req.user!.id, bodyOf<CreateOrderInput>(req)));
  },
  async mine(req: Request, res: Response) {
    res.json({ items: await svc.mine(req.user!.id) });
  },
  async detail(req: Request, res: Response) {
    res.json({ order: await svc.detailFor(req.user!, paramsOf<Id>(req).id) });
  },
  async adminList(req: Request, res: Response) {
    const q = queryOf<AdminOrdersQuery>(req);
    const { rows, total } = await ordersRepo.adminList(q);
    res.json({ items: rows.map(toOrderSummary), page: q.page, pageSize: q.pageSize, total });
  },
  async adminStatus(req: Request, res: Response) {
    const { id } = paramsOf<Id>(req);
    const { status, note } = bodyOf<{ status: OrderStatus; note?: string }>(req);
    const order = await svc.changeStatus(id, status, req.user!.id, note);
    await audit({ userId: req.user!.id, action: 'order.status', entity: 'order', entityId: id, meta: { status } });
    res.json({ order });
  },
  async adminPaid(req: Request, res: Response) {
    const { id } = paramsOf<Id>(req);
    const { paid } = bodyOf<{ paid: boolean }>(req);
    const order = await svc.setPaid(id, paid, req.user!.id);
    await audit({ userId: req.user!.id, action: 'order.paid', entity: 'order', entityId: id, meta: { paid } });
    res.json({ order });
  },
};
