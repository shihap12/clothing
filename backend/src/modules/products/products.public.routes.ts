import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { productsPublicController as c } from './products.public.controller.js';
import { colorQuery, listQuery, slugParam } from './products.schemas.js';

export const publicProductsRouter = Router();
publicProductsRouter.get('/', validate({ query: listQuery }), c.list);
publicProductsRouter.get('/:slug', validate({ params: slugParam }), c.detail);
publicProductsRouter.get('/:slug/tryon-assets', validate({ params: slugParam, query: colorQuery }), c.tryOnAssets);
