import { Router } from 'express';
import { ownerWritesStaffReads, requireAdmin } from '../../middleware/auth.js';
import { imageUpload } from '../../middleware/upload.js';
import { validate } from '../../middleware/validate.js';
import { tryonController as c } from './tryon.controller.js';
import { imageBody, usageQuery } from './tryon.schemas.js';

export const tryonRouter = Router();
tryonRouter.get('/status', c.status);
tryonRouter.post('/image', imageUpload().single('personImage'), validate({ body: imageBody }), c.generate);

export const adminTryonRouter = Router();
adminTryonRouter.use(requireAdmin, ownerWritesStaffReads);
adminTryonRouter.post('/image', imageUpload().single('personImage'), validate({ body: imageBody }), c.adminGenerate);
adminTryonRouter.get('/usage', validate({ query: usageQuery }), c.usage);
