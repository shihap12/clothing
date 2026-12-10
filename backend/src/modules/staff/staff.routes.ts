import { Router } from 'express';
import { requireOwner } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { staffController as c } from './staff.controller.js';
import { createStaffBody, idParam, updateStaffBody } from './staff.schemas.js';

/** Owner only. */
export const adminStaffRouter = Router();
adminStaffRouter.use(requireOwner);
adminStaffRouter.get('/', c.list);
adminStaffRouter.post('/', validate({ body: createStaffBody }), c.create);
adminStaffRouter.put('/:id', validate({ params: idParam, body: updateStaffBody }), c.update);
adminStaffRouter.delete('/:id', validate({ params: idParam }), c.remove);
