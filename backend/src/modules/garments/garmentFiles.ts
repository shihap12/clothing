import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { storage } from '../../adapters/storage/index.js';
import { env } from '../../config/env.js';
import type { GarmentAssetRow } from './garments.types.js';

export async function storeGarmentPhotos(productId: number, buf: Buffer, format: string, hasAlpha: boolean) {
  const id = randomUUID();
  const originalExtension = format === 'jpeg' ? 'jpg' : format;
  const normalizedExtension = hasAlpha ? 'png' : 'jpg';
  const originalPath = `garments/${productId}/${id}-original.${originalExtension}`;
  const normalizedPath = `garments/${productId}/${id}-normalized.${normalizedExtension}`;

  await storage.put(originalPath, buf);
  try {
    const image = sharp(buf, { limitInputPixels: env.MAX_IMAGE_PIXELS }).rotate().resize({
      width: 2048,
      height: 2048,
      fit: 'inside',
      withoutEnlargement: true,
    });
    const normalized = hasAlpha ? await image.png().toBuffer() : await image.jpeg({ quality: 92 }).toBuffer();
    await storage.put(normalizedPath, normalized);
  } catch (error) {
    await storage.delete(originalPath).catch(() => undefined);
    throw error;
  }
  return { originalPath, normalizedPath };
}

export async function deleteAll(g: Pick<GarmentAssetRow, 'original_path' | 'normalized_path'>) {
  for (const path of new Set([g.original_path, g.normalized_path])) {
    if (path) await storage.delete(path);
  }
}
