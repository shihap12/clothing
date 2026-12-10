import { Router } from 'express';
import { requireAdmin } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { categoriesController as c } from './categories.controller.js';
import { categoryBody, idParam } from './categories.schemas.js';

export const publicCategoriesRouter = Router();
publicCategoriesRouter.get('/', c.publicList);

export const adminCategoriesRouter = Router();
adminCategoriesRouter.use(requireAdmin);
adminCategoriesRouter.get('/', c.adminList);
adminCategoriesRouter.post('/', validate({ body: categoryBody }), c.create);
adminCategoriesRouter.put('/:id', validate({ params: idParam, body: categoryBody }), c.update);
adminCategoriesRouter.delete('/:id', validate({ params: idParam }), c.remove);
