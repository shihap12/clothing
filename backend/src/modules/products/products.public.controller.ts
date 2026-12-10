import type { Request, Response } from 'express';
import { paramsOf, queryOf } from '../../middleware/validate.js';
import type { ListQuery } from './products.schemas.js';
import { productsPublicService } from './products.public.service.js';

export const productsPublicController = {
  async list(req: Request, res: Response) {
    res.json(await productsPublicService.list(queryOf<ListQuery>(req)));
  },
  async detail(req: Request, res: Response) {
    res.json({ product: await productsPublicService.detail(paramsOf<{ slug: string }>(req).slug) });
  },
  async tryOnAssets(req: Request, res: Response) {
    const { slug } = paramsOf<{ slug: string }>(req);
    const { color } = queryOf<{ color?: string }>(req);
    res.json({ items: await productsPublicService.tryOnAssets(slug, color) });
  },
};
