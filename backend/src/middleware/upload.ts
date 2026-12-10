import multer from 'multer';
import sharp, { type Metadata } from 'sharp';
import { env } from '../config/env.js';
import { badRequest } from '../core/errors.js';

const ALLOWED_EXT = /\.(jpe?g|png|webp)$/i;
const ALLOWED_FORMATS = new Set(['jpeg', 'png', 'webp']);

/** Memory upload (files are validated before anything is written to disk). */
export const imageUpload = (maxMb = env.MAX_UPLOAD_MB) =>
  multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxMb * 1024 * 1024, files: 10 },
    fileFilter: (_req, file, cb) => {
      if (!ALLOWED_EXT.test(file.originalname) && file.originalname !== 'blob') {
        return cb(badRequest('نوع الملف غير مسموح'));
      }
      cb(null, true);
    },
  });

export interface InspectedImage {
  format: 'jpeg' | 'png' | 'webp';
  width: number;
  height: number;
  mime: 'image/jpeg' | 'image/png' | 'image/webp';
}

/**
 * Sniffs the real format from the bytes (not the client MIME) and enforces a
 * pixel limit to block decompression bombs.
 */
export async function inspectImage(buf: Buffer, minLongSide = 0): Promise<InspectedImage> {
  let meta: Metadata;
  try {
    meta = await sharp(buf, { limitInputPixels: env.MAX_IMAGE_PIXELS }).metadata();
  } catch {
    throw badRequest('الملف ليس صورة صالحة');
  }
  if (!meta.format || !ALLOWED_FORMATS.has(meta.format) || !meta.width || !meta.height) {
    throw badRequest('صيغة الصورة غير مدعومة (JPG / PNG / WebP فقط)');
  }
  if (meta.width * meta.height > env.MAX_IMAGE_PIXELS) throw badRequest('أبعاد الصورة كبيرة جداً');
  if (Math.max(meta.width, meta.height) < minLongSide) {
    throw badRequest(`دقة الصورة منخفضة، الحد الأدنى ${minLongSide} بكسل للضلع الأطول`);
  }
  const format = meta.format as InspectedImage['format'];
  return { format, width: meta.width, height: meta.height, mime: `image/${format}` };
}
