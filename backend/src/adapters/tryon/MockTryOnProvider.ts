import sharp from 'sharp';
import { env } from '../../config/env.js';
import type { ImageEditResult, ImageTryOnProvider } from './TryOnProvider.js';

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * مزود تجريبي مجاني للتطوير (MOCK_TRYON=true): لا يتصل بأي خدمة ولا يستهلك رصيداً.
 * يرجّع صورة الشخص مع شريط "MOCK" وصورة مصغّرة للقطعة المختارة.
 */
export class MockTryOnProvider implements ImageTryOnProvider {
  readonly configured = true;
  readonly model = 'mock';

  async edit(
    personImage: Buffer,
    garmentImage: Buffer,
    _safetyIdentifier: string,
    layerOnTop = false,
  ): Promise<ImageEditResult> {
    await sleep(800); // محاكاة زمن الانتظار الحقيقي

    const base = await sharp(personImage, { limitInputPixels: env.MAX_IMAGE_PIXELS })
      .rotate()
      .resize(768, 1024, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 85 })
      .toBuffer();
    const { width = 768, height = 1024 } = await sharp(base).metadata();

    const thumb = await sharp(garmentImage, { limitInputPixels: env.MAX_IMAGE_PIXELS })
      .rotate()
      .flatten({ background: '#ffffff' })
      .resize({
        width: Math.max(1, Math.round(width * 0.3)),
        height: Math.max(1, Math.round(height * 0.35)),
        fit: 'inside',
      })
      .jpeg({ quality: 85 })
      .toBuffer();
    const thumbMeta = await sharp(thumb).metadata();
    const thumbW = thumbMeta.width ?? 0;
    const thumbH = thumbMeta.height ?? 0;

    const banner = Buffer.from(
      `<svg width="${width}" height="48" xmlns="http://www.w3.org/2000/svg">` +
        `<rect width="100%" height="100%" fill="rgba(0,0,0,0.65)"/>` +
        `<text x="50%" y="31" font-size="22" fill="#ffffff" text-anchor="middle" font-family="Arial, sans-serif">` +
        `MOCK TRY-ON${layerOnTop ? ' (layered)' : ''}</text></svg>`,
    );

    const image = await sharp(base)
      .composite([
        { input: banner, left: 0, top: 0 },
        {
          input: thumb,
          left: Math.max(0, width - thumbW - 12),
          top: Math.max(0, height - thumbH - 12),
        },
      ])
      .jpeg({ quality: 88 })
      .toBuffer();

    return { image, costUsd: 0 };
  }
}

export const mockTryOnProvider = new MockTryOnProvider();