import type { Request, Response } from 'express';
import { bodyOf, paramsOf } from '../../middleware/validate.js';
import type { CartLineInput } from './cart.schemas.js';
import { cartService } from './cart.service.js';

export const cartController = {
  async get(req: Request, res: Response) {
    res.json({ cart: await cartService.get(req.user!.id) });
  },
  async setItem(req: Request, res: Response) {
    res.json({ cart: await cartService.setItem(req.user!.id, bodyOf<CartLineInput>(req)) });
  },
  async removeItem(req: Request, res: Response) {
    res.json({ cart: await cartService.removeItem(req.user!.id, paramsOf<{ id: number }>(req).id) });
  },
  async merge(req: Request, res: Response) {
    res.json({ cart: await cartService.merge(req.user!.id, bodyOf<{ items: CartLineInput[] }>(req).items) });
  },
  async quote(req: Request, res: Response) {
    res.json({ cart: await cartService.quote(bodyOf<{ items: CartLineInput[] }>(req).items) });
  },
};
