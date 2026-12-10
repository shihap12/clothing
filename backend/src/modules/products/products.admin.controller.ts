import type { Request, Response } from 'express';
import { badRequest } from '../../core/errors.js';
import { bodyOf, paramsOf, queryOf } from '../../middleware/validate.js';
import { audit } from '../audit/audit.repository.js';
import { productImagesService } from './productImages.service.js';
import { productsAdminService as svc } from './products.admin.service.js';
import type { AdminListQuery, ProductBody, VariantBody } from './products.schemas.js';

type Id = { id: number };
type VarIds = { id: number; variantId: number };
type ImgIds = { id: number; imageId: number };

const log = (req: Request, action: string, entityId: number, meta?: Record<string, unknown>) =>
  audit({ userId: req.user!.id, action, entity: 'product', entityId, meta });

export const productsAdminController = {
  async list(req: Request, res: Response) {
    res.json(await svc.list(queryOf<AdminListQuery>(req)));
  },
  async get(req: Request, res: Response) {
    res.json({ product: await svc.get(paramsOf<Id>(req).id) });
  },
  async create(req: Request, res: Response) {
    const product = await svc.create(bodyOf<ProductBody>(req), req.user!.id);
    await log(req, 'product.create', product.id);
    res.status(201).json({ product });
  },
  async update(req: Request, res: Response) {
    const { id } = paramsOf<Id>(req);
    const product = await svc.update(id, bodyOf<ProductBody>(req));
    await log(req, 'product.update', id);
    res.json({ product });
  },
  async publish(req: Request, res: Response) {
    const { id } = paramsOf<Id>(req);
    const { is_published } = bodyOf<{ is_published: boolean }>(req);
    const product = await svc.setPublished(id, is_published);
    await log(req, is_published ? 'product.publish' : 'product.unpublish', id);
    res.json({ product });
  },
  async remove(req: Request, res: Response) {
    const { id } = paramsOf<Id>(req);
    await svc.remove(id);
    await log(req, 'product.delete', id);
    res.status(204).end();
  },
  async addVariant(req: Request, res: Response) {
    const { id } = paramsOf<Id>(req);
    const variant = await svc.addVariant(id, bodyOf<VariantBody>(req));
    await log(req, 'variant.create', id, { variantId: variant.id });
    res.status(201).json({ variant });
  },
  async updateVariant(req: Request, res: Response) {
    const { id, variantId } = paramsOf<VarIds>(req);
    const variant = await svc.updateVariant(id, variantId, bodyOf<VariantBody>(req));
    await log(req, 'variant.update', id, { variantId });
    res.json({ variant });
  },
  async removeVariant(req: Request, res: Response) {
    const { id, variantId } = paramsOf<VarIds>(req);
    await svc.removeVariant(id, variantId);
    await log(req, 'variant.delete', id, { variantId });
    res.status(204).end();
  },
  async uploadImages(req: Request, res: Response) {
    const { id } = paramsOf<Id>(req);
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    if (!files.length) throw badRequest('لم يتم اختيار صور');
    const images = await productImagesService.upload(id, files, req.body?.alt_ar);
    await log(req, 'image.upload', id, { count: images.length });
    res.status(201).json({ images });
  },
  async reorderImages(req: Request, res: Response) {
    const { id } = paramsOf<Id>(req);
    res.json({ images: await productImagesService.reorder(id, bodyOf<{ order: number[] }>(req).order) });
  },
  async removeImage(req: Request, res: Response) {
    const { id, imageId } = paramsOf<ImgIds>(req);
    await productImagesService.remove(id, imageId);
    await log(req, 'image.delete', id, { imageId });
    res.status(204).end();
  },
};
