import sharp from 'sharp';
import { storage } from '../../adapters/storage/index.js';
import { AppError, notFound } from '../../core/errors.js';
import { db } from '../../db/knex.js';
import { inspectImage } from '../../middleware/upload.js';
import { productsRepo } from '../products/products.repository.js';
import { variantsRepo } from '../products/variants.repository.js';
import { deleteAll, storeGarmentPhotos } from './garmentFiles.js';
import { toAdminGarment } from './garments.mapper.js';
import { garmentsRepo } from './garments.repository.js';
import type { UploadBody } from './garments.schemas.js';

export const MIN_GARMENT_DIMENSION = 512;

async function mustGet(id: number) {
  const garment = await garmentsRepo.find(id);
  if (!garment) throw notFound('صورة القطعة غير موجودة');
  return garment;
}

export const garmentsService = {
  async upload(productId: number, file: Express.Multer.File, body: UploadBody) {
    const product = await productsRepo.findById(productId);
    if (!product) throw notFound('المنتج غير موجود');
    if (product.garment_type === 'other') {
      throw new AppError(400, 'UNSUPPORTED_TYPE', 'نوع القطعة لا يدعم القياس الافتراضي');
    }

    const imageInfo = await inspectImage(file.buffer);
    if (imageInfo.width < MIN_GARMENT_DIMENSION || imageInfo.height < MIN_GARMENT_DIMENSION) {
      throw new AppError(400, 'IMAGE_TOO_SMALL', `أبعاد الصورة يجب ألا تقل عن ${MIN_GARMENT_DIMENSION}×${MIN_GARMENT_DIMENSION}`);
    }
    const { hasAlpha } = await sharp(file.buffer).metadata();
    const paths = await storeGarmentPhotos(productId, file.buffer, imageInfo.format, Boolean(hasAlpha));
    const existing = await garmentsRepo.findByProductColor(productId, body.color_hex);

    let id: number;
    try {
      id = await db.transaction(async (trx) => {
        let assetId: number;
        const values = {
          original_path: paths.originalPath,
          normalized_path: paths.normalizedPath,
          status: 'draft' as const,
          approved_by: null,
          approved_at: null,
          color_name_ar: body.color_name_ar ?? existing?.color_name_ar ?? null,
        };
        if (existing) {
          assetId = existing.id;
          await garmentsRepo.update(assetId, values, trx);
        } else {
          assetId = await garmentsRepo.create({
            product_id: productId,
            color_hex: body.color_hex,
            ...values,
          }, trx);
        }
        return assetId;
      });
    } catch (error) {
      await Promise.all([paths.originalPath, paths.normalizedPath].map((path) => storage.delete(path).catch(() => undefined)));
      throw error;
    }
    if (existing) await deleteAll(existing).catch(() => undefined);
    await variantsRepo.linkAsset(productId, body.color_hex, id);
    return toAdminGarment((await garmentsRepo.find(id))!);
  },

  async get(id: number) {
    return toAdminGarment(await mustGet(id));
  },

  async approve(id: number, userId: number) {
    const garment = await mustGet(id);
    await garmentsRepo.update(id, { status: 'approved', approved_by: userId, approved_at: new Date() });
    await variantsRepo.linkAsset(garment.product_id, garment.color_hex, id);
    return toAdminGarment((await garmentsRepo.find(id))!);
  },

  async reject(id: number) {
    const garment = await mustGet(id);
    await garmentsRepo.update(id, { status: 'rejected', approved_by: null, approved_at: null });
    await variantsRepo.linkAsset(garment.product_id, garment.color_hex, null);
    return toAdminGarment((await garmentsRepo.find(id))!);
  },

  async unapprove(id: number) {
    const garment = await mustGet(id);
    if (garment.status !== 'approved') throw new AppError(409, 'NOT_APPROVED', 'القطعة غير معتمدة');
    await garmentsRepo.update(id, { status: 'draft', approved_by: null, approved_at: null });
    await variantsRepo.linkAsset(garment.product_id, garment.color_hex, null);
    return toAdminGarment((await garmentsRepo.find(id))!);
  },

  async remove(id: number) {
    const garment = await mustGet(id);
    await variantsRepo.linkAsset(garment.product_id, garment.color_hex, null);
    await garmentsRepo.remove(id);
    await deleteAll(garment).catch(() => undefined);
  },
};
