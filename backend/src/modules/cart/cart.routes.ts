import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { cartController as c } from './cart.controller.js';
import { itemParam, linesBody, setItemBody } from './cart.schemas.js';

export const cartRouter = Router();
cartRouter.post('/quote', validate({ body: linesBody }), c.quote);
cartRouter.get('/', requireAuth, c.get);
cartRouter.put('/items', requireAuth, validate({ body: setItemBody }), c.setItem);
cartRouter.delete('/items/:id', requireAuth, validate({ params: itemParam }), c.removeItem);
cartRouter.post('/merge', requireAuth, validate({ body: linesBody }), c.merge);
