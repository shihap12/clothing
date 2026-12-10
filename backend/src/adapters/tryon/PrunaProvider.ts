import sharp from 'sharp';
import { env } from '../../config/env.js';
import { AppError } from '../../core/errors.js';
import type { ImageEditResult, ImageTryOnProvider } from './TryOnProvider.js';

// Pruna AI API: https://docs.api.pruna.ai
const API_BASE = 'https://api.pruna.ai/v1';
const MODEL = 'p-image-try-on';
const POLL_INTERVAL_MS = 1_000;
const REQUEST_TIMEOUT_MS = 30_000;
const MAX_POLL_NETWORK_FAILURES = 3;

// السعر حسب التوثيق: 0.015$ للقطعة الأولى (عادي) و 0.008$ في وضع turbo
const costUsd = () => (env.PRUNA_TURBO ? 0.008 : 0.015);

interface PrunaErrorBody {
  error?: string | { code?: string; message?: string };
  message?: string;
  status_code?: number;
  moderation?: unknown;
}

interface FileUploadResponse {
  urls?: { get?: string };
}

interface PredictionResponse extends PrunaErrorBody {
  id?: string;
  status?: 'starting' | 'processing' | 'succeeded' | 'failed' | 'canceled';
  generation_url?: string;
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function errorText(body: PrunaErrorBody | null): { code: string; message: string } {
  if (!body) return { code: '', message: '' };
  if (typeof body.error === 'string') return { code: '', message: body.error };
  if (body.error && typeof body.error === 'object') {
    return { code: body.error.code ?? '', message: body.error.message ?? '' };
  }
  return { code: '', message: body.message ?? '' };
}

function mapError(body: PrunaErrorBody | null, httpStatus?: number): AppError {
  const { code, message } = errorText(body);
  const status = httpStatus ?? body?.status_code;
  const text = `${code} ${message}`.toLowerCase();

  if (httpStatus === 401 || httpStatus === 403) {
    return new AppError(503, 'TRYON_NOT_CONFIGURED', 'مفتاح Pruna غير صالح أو غير مضبوط على الخادم');
  }
  if (httpStatus === 402 || code === 'QUOTA_EXCEEDED' || text.includes('quota') || text.includes('credit')) {
    return new AppError(502, 'TRYON_QUOTA_EXHAUSTED', 'انتهى رصيد Pruna. اشحن الرصيد من لوحة Pruna');
  }
  if (httpStatus === 429 || status === 503) {
    return new AppError(503, 'TRYON_BUSY', 'الخدمة مشغولة حالياً، حاول بعد قليل');
  }
  if (body?.moderation || text.includes('moderation') || text.includes('safety') || text.includes('nsfw')) {
    return new AppError(422, 'TRYON_CONTENT_REJECTED', 'تعذر معالجة هذه الصورة أو القطعة لأنها لا تتوافق مع سياسة المحتوى');
  }
  if (code === 'TIMEOUT') {
    return new AppError(504, 'TRYON_TIMEOUT', 'استغرق توليد الصورة وقتاً أطول من المتوقع. حاول مرة أخرى');
  }
  if (code === 'INVALID_INPUT' || status === 400 || status === 413 || status === 422) {
    return new AppError(400, 'TRYON_INVALID_IMAGE', 'تعذر معالجة الصورة. جرّب صورة أوضح للجسم كاملاً أو من الأمام');
  }
  return new AppError(502, 'TRYON_PROVIDER_ERROR', 'تعذر توليد صورة التجربة. حاول مرة أخرى لاحقاً');
}

async function prunaFetch<T>(
  path: string,
  init: { method: 'GET' | 'POST'; body?: BodyInit; headers?: Record<string, string> },
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: init.method,
    headers: { apikey: env.PRUNA_API_KEY, ...init.headers },
    body: init.body,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  const body = (await res.json().catch(() => null)) as (T & PrunaErrorBody) | null;
  if (!res.ok) throw mapError(body, res.status);
  return body as T;
}

async function normalizedJpeg(input: Buffer): Promise<Buffer> {
  return sharp(input, { limitInputPixels: env.MAX_IMAGE_PIXELS })
    .rotate()
    .flatten({ background: '#ffffff' }) // صور القطع الشفافة (PNG) تصبح بخلفية بيضاء
    .resize(1024, 1536, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 90 })
    .toBuffer();
}

/** Pruna يقبل روابط فقط: نرفع الصورة على /v1/files ونستخدم الرابط الراجع */
async function uploadImage(jpeg: Buffer, name: string): Promise<string> {
  const form = new FormData();
  form.append('content', new Blob([new Uint8Array(jpeg)], { type: 'image/jpeg' }), name);
  const uploaded = await prunaFetch<FileUploadResponse>('/files', { method: 'POST', body: form });
  const url = uploaded.urls?.get;
  if (!url) throw new AppError(502, 'TRYON_PROVIDER_ERROR', 'تعذر رفع الصورة لخدمة التوليد. حاول مرة أخرى');
  return url;
}

async function waitForResult(id: string): Promise<string> {
  const deadline = Date.now() + env.PRUNA_TIMEOUT_MS;
  let networkFailures = 0;

  while (Date.now() < deadline) {
    await sleep(POLL_INTERVAL_MS);
    let status: PredictionResponse;
    try {
      status = await prunaFetch<PredictionResponse>(`/predictions/status/${encodeURIComponent(id)}`, {
        method: 'GET',
      });
      networkFailures = 0;
    } catch (error) {
      if (error instanceof AppError) throw error;
      networkFailures += 1;
      if (networkFailures >= MAX_POLL_NETWORK_FAILURES) throw error;
      continue;
    }
    if (status.status === 'succeeded') {
      if (!status.generation_url) {
        throw new AppError(502, 'TRYON_EMPTY_RESULT', 'لم يُرجع مزود الصور نتيجة صالحة');
      }
      return status.generation_url;
    }
    if (status.status === 'failed' || status.status === 'canceled') throw mapError(status);
  }
  throw new AppError(504, 'TRYON_TIMEOUT', 'استغرق توليد الصورة وقتاً أطول من المتوقع. حاول مرة أخرى');
}

async function downloadResult(generationUrl: string): Promise<Buffer> {
  let url: string;
  if (generationUrl.startsWith('https://')) url = generationUrl;
  else if (generationUrl.startsWith('/v1/')) url = `https://api.pruna.ai${generationUrl}`;
  else url = `${API_BASE}/predictions/delivery/${generationUrl.replace(/^\/+/, '')}`;

  // نرسل المفتاح فقط لخادم Pruna نفسه
  const headers: Record<string, string> = {};
  if (new URL(url).hostname === 'api.pruna.ai') headers.apikey = env.PRUNA_API_KEY;

  const res = await fetch(url, { headers, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new AppError(502, 'TRYON_PROVIDER_ERROR', 'تعذر تحميل الصورة الناتجة من Pruna');
  return Buffer.from(await res.arrayBuffer());
}

export class PrunaProvider implements ImageTryOnProvider {
  get configured() {
    return Boolean(env.PRUNA_API_KEY);
  }

  get model() {
    return MODEL;
  }

  async edit(
    personImage: Buffer,
    garmentImage: Buffer,
    _safetyIdentifier: string,
    _layerOnTop = false,
  ): Promise<ImageEditResult> {
    if (!this.configured) {
      throw new AppError(503, 'TRYON_NOT_CONFIGURED', 'خدمة توليد الصور غير مضبوطة على الخادم');
    }

    const [person, garment] = await Promise.all([normalizedJpeg(personImage), normalizedJpeg(garmentImage)]);
    const [personUrl, garmentUrl] = await Promise.all([
      uploadImage(person, 'person.jpg'),
      uploadImage(garment, 'garment.jpg'),
    ]);

    const created = await prunaFetch<PredictionResponse>('/predictions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Model: MODEL },
      body: JSON.stringify({
        input: {
          person_image: personUrl,
          garment_images: [garmentUrl],
          turbo: env.PRUNA_TURBO,
          output_format: 'jpg',
          output_quality: 90,
          preserve_input_size: true,
        },
      }),
    });

    let generationUrl = created.generation_url;
    if (!generationUrl) {
      if (!created.id) throw new AppError(502, 'TRYON_PROVIDER_ERROR', 'تعذر توليد صورة التجربة. حاول مرة أخرى لاحقاً');
      generationUrl = await waitForResult(created.id);
    }

    const raw = await downloadResult(generationUrl);
    const image = await sharp(raw, { limitInputPixels: env.MAX_IMAGE_PIXELS }).jpeg({ quality: 90 }).toBuffer();
    return { image, costUsd: costUsd() };
  }
}

export const prunaProvider = new PrunaProvider();