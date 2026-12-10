import { Router } from 'express';
import { requireAdmin } from '../../middleware/auth.js';
import { imageUpload } from '../../middleware/upload.js';
import { validate } from '../../middleware/validate.js';
import { garmentsController as c } from './garments.controller.js';
import { idParam, uploadBody } from './garments.schemas.js';

/** Mounted at /api/admin/products/:id/garments */
export const productGarmentsRouter = Router({ mergeParams: true });
productGarmentsRouter.use(requireAdmin);
productGarmentsRouter.post('/', imageUpload().single('image'), validate({ params: idParam, body: uploadBody }), c.upload);

/** Mounted at /api/admin/garments */
export const adminGarmentsRouter = Router();
adminGarmentsRouter.use(requireAdmin);
adminGarmentsRouter.get('/:id', validate({ params: idParam }), c.get);
adminGarmentsRouter.post('/:id/approve', validate({ params: idParam }), c.approve);
adminGarmentsRouter.post('/:id/reject', validate({ params: idParam }), c.reject);
adminGarmentsRouter.post('/:id/unapprove', validate({ params: idParam }), c.unapprove);
adminGarmentsRouter.delete('/:id', validate({ params: idParam }), c.remove);
