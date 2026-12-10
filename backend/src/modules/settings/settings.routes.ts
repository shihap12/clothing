import { Router } from 'express';
import { ownerWritesStaffReads, requireAdmin } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { settingsController as c } from './settings.controller.js';
import { settingsUpdateSchema } from './settings.schemas.js';

export const publicSettingsRouter = Router();
publicSettingsRouter.get('/', c.publicSettings);

export const adminSettingsRouter = Router();
adminSettingsRouter.use(requireAdmin, ownerWritesStaffReads);
adminSettingsRouter.get('/', c.adminGet);
adminSettingsRouter.put('/', validate({ body: settingsUpdateSchema }), c.adminUpdate);
