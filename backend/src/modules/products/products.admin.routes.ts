import { Router } from 'express';
import { requireAdmin } from '../../middleware/auth.js';
import { imageUpload } from '../../middleware/upload.js';
import { validate } from '../../middleware/validate.js';
import { productsAdminController as c } from './products.admin.controller.js';
import {
  adminListQuery,
  idParam,
  productBody,
  productImageParams,
  productVariantParams,
  publishBody,
  reorderBody,
  variantBody,
} from './products.schemas.js';

export const adminProductsRouter = Router();
adminProductsRouter.use(requireAdmin);

adminProductsRouter.get('/', validate({ query: adminListQuery }), c.list);
adminProductsRouter.post('/', validate({ body: productBody }), c.create);
adminProductsRouter.get('/:id', validate({ params: idParam }), c.get);
adminProductsRouter.put('/:id', validate({ params: idParam, body: productBody }), c.update);
adminProductsRouter.delete('/:id', validate({ params: idParam }), c.remove);
adminProductsRouter.post('/:id/publish', validate({ params: idParam, body: publishBody }), c.publish);

adminProductsRouter.post('/:id/variants', validate({ params: idParam, body: variantBody }), c.addVariant);
adminProductsRouter.put('/:id/variants/:variantId', validate({ params: productVariantParams, body: variantBody }), c.updateVariant);
adminProductsRouter.delete('/:id/variants/:variantId', validate({ params: productVariantParams }), c.removeVariant);

adminProductsRouter.post('/:id/images', validate({ params: idParam }), imageUpload().array('images', 10), c.uploadImages);
adminProductsRouter.put('/:id/images/order', validate({ params: idParam, body: reorderBody }), c.reorderImages);
adminProductsRouter.delete('/:id/images/:imageId', validate({ params: productImageParams }), c.removeImage);
