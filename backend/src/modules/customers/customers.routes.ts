import { Router } from 'express';
import { requireAdmin } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { customersController as c } from './customers.controller.js';
import { customersListQuery, idParam } from './customers.schemas.js';

/** Owner and staff: read-only. */
export const adminCustomersRouter = Router();
adminCustomersRouter.use(requireAdmin);
adminCustomersRouter.get('/', validate({ query: customersListQuery }), c.list);
adminCustomersRouter.get('/:id', validate({ params: idParam }), c.detail);
