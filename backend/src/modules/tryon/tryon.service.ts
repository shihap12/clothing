import { AppError, notFound } from '../../core/errors.js';
import { logger } from '../../core/logger.js';
import { storage } from '../../adapters/storage/index.js';
import { prunaProvider } from '../../adapters/tryon/PrunaProvider.js';
import { mockTryOnProvider } from '../../adapters/tryon/MockTryOnProvider.js';
import type { ImageTryOnProvider } from '../../adapters/tryon/TryOnProvider.js';
import { inspectImage } from '../../middleware/upload.js';
import { env, isProd } from '../../config/env.js';
import { garmentsRepo } from '../garments/garments.repository.js';
import { productsRepo } from '../products/products.repository.js';
import { settingsService } from '../settings/settings.service.js';
import { hashIp, hashVisitor } from './tryon.limits.js';
import { tryonCache } from './tryon.cache.js';
import { usageRepo } from './usage.repository.js';

const requestReservationUsd = () => env.TRYON_RESERVE_USD;

interface ActiveProvider {
  name: 'pruna' | 'mock';
  impl: ImageTryOnProvider;
}

const activeProvider = (): ActiveProvider => {
  // وضع التطوير المجاني. يُتجاهل في الإنتاج حتى لا يُترك مفعلاً بالخطأ.
  if (env.MOCK_TRYON && !isProd) return { name: 'mock', impl: mockTryOnProvider };
  return { name: 'pruna', impl: prunaProvider };
};

// يدخل في مفتاح الكاش حتى لا تختلط نتائج المزودين (ولا نتائج mock بنتائج حقيقية)
const cacheVariant = (provider: ActiveProvider) => `${provider.name}:${provider.impl.model}`;

export const tryonService = {
  async status(visitorId: string, ip: string) {
    const settings = await settingsService.get();
    const { impl: provider } = activeProvider();
    const limits = await usageRepo.limits({
      visitorHash: hashVisitor(visitorId),
      ipHash: hashIp(ip),
      dailyBudgetUsd: settings.image_tryon_daily_budget_usd,
      reservationUsd: requestReservationUsd(),
    });
    const enabled = settings.image_tryon_enabled && provider.configured;
    return {
      enabled,
      model: provider.model,
      remainingBudgetUsd: limits.remainingBudgetUsd,
      requestReservationUsd: limits.requestReservationUsd,
      activeRequests: limits.activeRequests,
      visitorRequestsThisHour: limits.visitorRequestsThisHour,
      visitorRequestsToday: limits.visitorRequestsToday,
      reason: !settings.image_tryon_enabled ? 'disabled' : !provider.configured ? 'not_configured' : null,
    };
  },

  async generate(input: {
    productId: number;
    garmentAssetId?: number;
    mannequinId?: string;
    comboKey?: string;
    layerOnTop?: boolean;
    personImage: Buffer;
    ip: string;
    visitorId: string;
    allowUnpublished?: boolean;
  }) {
    const active = activeProvider();
    const provider = active.impl;

    const cacheKey =
      input.mannequinId && input.comboKey
        ? tryonCache.buildKey(input.mannequinId, input.comboKey, cacheVariant(active))
        : null;
    if (cacheKey) {
      const cached = await tryonCache.get(cacheKey);
      if (cached) {
        logger.info({ cacheKey }, 'Serving cached mannequin try-on image');
        return cached;
      }
    }

    const settings = await settingsService.get();
    if (!settings.image_tryon_enabled) {
      throw new AppError(503, 'TRYON_DISABLED', 'تجربة الصور غير متاحة حالياً');
    }
    if (!provider.configured) {
      throw new AppError(503, 'TRYON_NOT_CONFIGURED', 'مفتاح الذكاء الاصطناعي غير مضبوط على الخادم');
    }

    await inspectImage(input.personImage, 512);
    const product = await productsRepo.findById(input.productId);
    const garment = input.garmentAssetId
      ? await garmentsRepo.find(input.garmentAssetId)
      : (await garmentsRepo.approvedForProduct(input.productId))[0];
    if (
      !product ||
      (!input.allowUnpublished && !product.is_published) ||
      !garment ||
      garment.product_id !== input.productId ||
      garment.status !== 'approved' ||
      product.garment_type === 'other'
    ) {
      throw notFound('القطعة غير متاحة للتجربة');
    }

    const reservationUsd = requestReservationUsd();
    const usageId = await usageRepo.reserveGeneration({
      provider: active.name,
      model: provider.model,
      productId: product.id,
      garmentAssetId: garment.id,
      visitorHash: hashVisitor(input.visitorId),
      ipHash: hashIp(input.ip),
      limits: {
        dailyBudgetUsd: settings.image_tryon_daily_budget_usd,
        visitorHourlyLimit: settings.image_tryon_visitor_hourly_limit,
        visitorDailyLimit: settings.image_tryon_visitor_daily_limit,
        ipDailyLimit: settings.image_tryon_ip_daily_limit,
        maxConcurrentRequests: settings.image_tryon_max_concurrent_requests,
        reservationUsd,
      },
    });

    const startedAt = Date.now();
    try {
      const garmentImage = await storage.get(garment.normalized_path || garment.original_path);
      const result = await provider.edit(
        input.personImage,
        garmentImage,
        hashVisitor(input.visitorId),
        Boolean(input.layerOnTop),
      );
      if (cacheKey) {
        await tryonCache.set(cacheKey, result.image).catch(() => undefined);
      }
      await usageRepo.finishGeneration(usageId, 'success', result.costUsd, Date.now() - startedAt);
      return result.image;
    } catch (error) {
      await usageRepo.finishGeneration(usageId, 'failed', 0, Date.now() - startedAt);
      if (error instanceof AppError) throw error;
      const errObj = error as { status?: number; code?: string; message?: string };
      logger.error(
        {
          usageId,
          provider: active.name,
          model: provider.model,
          errorName: error instanceof Error ? error.name : 'UnknownError',
          errorCode: errObj?.code,
          errorStatus: errObj?.status,
          errorMessage: errObj?.message,
        },
        'Image try-on generation failed',
      );
      throw new AppError(502, 'TRYON_PROVIDER_ERROR', 'تعذر توليد صورة التجربة. حاول مرة أخرى لاحقاً');
    }
  },
};