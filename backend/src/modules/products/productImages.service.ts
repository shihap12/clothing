import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { storage } from '../../adapters/storage/index.js';
import { env } from '../../config/env.js';
import { notFound } from '../../core/errors.js';
import { inspectImage } from '../../middleware/upload.js';
import { imagesRepo } from './images.repository.js';
import { toImage } from './products.mapper.js';
import { productsRepo } from './products.repository.js';

/** Re-encodes uploads to WebP (strips metadata, normalizes size) with random filenames. */
export const productImagesService = {
  async upload(productId: number, files: Express.Multer.File[], altAr?: string) {
    if (!(await productsRepo.findById(productId))) throw notFound('المنتج غير موجود');
    let sort = await imagesRepo.maxSort(productId);
    const created = [];
    for (const file of files) {
      await inspectImage(file.buffer);
      const webp = await sharp(file.buffer, { limitInputPixels: env.MAX_IMAGE_PIXELS })
        .rotate()
        .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
      const key = `products/${productId}/${randomUUID()}.webp`;
      await storage.put(key, webp);
      sort += 1;
      const id = await imagesRepo.create({ product_id: productId, path: key, alt_ar: altAr ?? null, sort_order: sort });
      created.push(toImage((await imagesRepo.find(id))!));
    }
    return created;
  },

  async reorder(productId: number, order: number[]) {
    const images = await imagesRepo.forProduct(productId);
    const owned = new Set(images.map((i) => i.id));
    await Promise.all(order.filter((id) => owned.has(id)).map((id, idx) => imagesRepo.setOrder(id, idx)));
    return (await imagesRepo.forProduct(productId)).map(toImage);
  },

  async remove(productId: number, imageId: number) {
    const img = await imagesRepo.find(imageId);
    if (!img || img.product_id !== productId) throw notFound('الصورة غير موجودة');
    await imagesRepo.remove(imageId);
    await storage.delete(img.path);
  },
};
