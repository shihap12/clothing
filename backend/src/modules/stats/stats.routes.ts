import { Router } from 'express';
import { requireAdmin } from '../../middleware/auth.js';
import { statsController as c } from './stats.controller.js';

export const adminStatsRouter = Router();
adminStatsRouter.use(requireAdmin);
adminStatsRouter.get('/', c.dashboard);
