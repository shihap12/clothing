import { Router } from 'express';
import { requireAdmin, requireAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { ordersController as c } from './orders.controller.js';
import { adminOrdersQuery, createOrderBody, idParam, paidBody, statusBody } from './orders.schemas.js';

export const ordersRouter = Router();
ordersRouter.use(requireAuth);
ordersRouter.post('/', validate({ body: createOrderBody }), c.create);
ordersRouter.get('/mine', c.mine);
ordersRouter.get('/:id', validate({ params: idParam }), c.detail);

export const adminOrdersRouter = Router();
adminOrdersRouter.use(requireAdmin);
adminOrdersRouter.get('/', validate({ query: adminOrdersQuery }), c.adminList);
adminOrdersRouter.get('/:id', validate({ params: idParam }), c.detail);
adminOrdersRouter.put('/:id/status', validate({ params: idParam, body: statusBody }), c.adminStatus);
adminOrdersRouter.put('/:id/paid', validate({ params: idParam, body: paidBody }), c.adminPaid);
