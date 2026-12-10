import type { Request, Response } from 'express';
import { paramsOf, queryOf } from '../../middleware/validate.js';
import type { CustomersListQuery } from './customers.schemas.js';
import { customersService } from './customers.service.js';

export const customersController = {
  async list(req: Request, res: Response) {
    res.json(await customersService.list(queryOf<CustomersListQuery>(req)));
  },
  async detail(req: Request, res: Response) {
    res.json(await customersService.detail(paramsOf<{ id: number }>(req).id));
  },
};
