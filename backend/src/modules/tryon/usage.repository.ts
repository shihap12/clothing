import type { Knex } from 'knex';
import { AppError } from '../../core/errors.js';
import { db } from '../../db/knex.js';

interface AdmissionLimits {
  dailyBudgetUsd: number;
  visitorHourlyLimit: number;
  visitorDailyLimit: number;
  ipDailyLimit: number;
  maxConcurrentRequests: number;
  reservationUsd: number;
}

interface StartGeneration {
  provider: string;
  model: string;
  productId: number;
  garmentAssetId: number;
  visitorHash: string;
  ipHash: string;
  limits: AdmissionLimits;
}

const LOCK_NAME = 'store:image-tryon-admission';

export const startOfUtcDay = () => {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  return date;
};

async function expireStale(trx: Knex | typeof db = db) {
  const staleBefore = new Date(Date.now() - 15 * 60 * 1000);
  return trx('image_tryon_usage')
    .where({ status: 'started' })
    .where('created_at', '<', staleBefore)
    .update({ status: 'failed', finished_at: trx.fn.now() });
}

async function budgetCommitted(trx: Knex | typeof db, since: Date) {
  const result = await trx('image_tryon_usage')
    .where('created_at', '>=', since)
    .select(
      trx.raw('COALESCE(SUM(cost_usd), 0) as spent'),
      trx.raw("COALESCE(SUM(CASE WHEN status = 'started' THEN reserved_cost_usd ELSE 0 END), 0) as reserved"),
    )
    .first();
  return Number(result?.spent ?? 0) + Number(result?.reserved ?? 0);
}

export const usageRepo = {
  async reserveGeneration(input: StartGeneration): Promise<number> {
    return db.transaction(async (trx) => {
      const [lockRows] = await trx.raw('SELECT GET_LOCK(?, 10) AS acquired', [LOCK_NAME]);
      if (Number(lockRows?.[0]?.acquired) !== 1) {
        throw new AppError(503, 'TRYON_BUSY', 'الخدمة مشغولة، حاول مرة أخرى');
      }
      try {
        await expireStale(trx);
        const since = startOfUtcDay();
        const visitorSince = new Date(Date.now() - 60 * 60 * 1000);
        const [visitorHourly, visitorDaily, ipDaily, activeRequests] = await Promise.all([
          trx('image_tryon_usage')
            .where({ visitor_hash: input.visitorHash })
            .where('created_at', '>=', visitorSince)
            .whereNot('status', 'failed')
            .count({ count: 'id' })
            .first(),
          trx('image_tryon_usage')
            .where({ visitor_hash: input.visitorHash })
            .where('created_at', '>=', since)
            .whereNot('status', 'failed')
            .count({ count: 'id' })
            .first(),
          trx('image_tryon_usage')
            .where({ ip_hash: input.ipHash })
            .where('created_at', '>=', since)
            .whereNot('status', 'failed')
            .count({ count: 'id' })
            .first(),
          trx('image_tryon_usage').where({ status: 'started' }).count({ count: 'id' }).first(),
        ]);

        if (Number(visitorHourly?.count ?? 0) >= input.limits.visitorHourlyLimit) {
          throw new AppError(429, 'TRYON_VISITOR_HOURLY_LIMIT', 'وصلت إلى حد التجارب المسموح خلال الساعة');
        }
        if (Number(visitorDaily?.count ?? 0) >= input.limits.visitorDailyLimit) {
          throw new AppError(429, 'TRYON_VISITOR_DAILY_LIMIT', 'وصلت إلى حد التجارب اليومي');
        }
        if (Number(ipDaily?.count ?? 0) >= input.limits.ipDailyLimit) {
          throw new AppError(429, 'TRYON_IP_DAILY_LIMIT', 'وصل عنوان الشبكة إلى حد التجارب اليومي');
        }
        if (Number(activeRequests?.count ?? 0) >= input.limits.maxConcurrentRequests) {
          throw new AppError(429, 'TRYON_CONCURRENCY_LIMIT', 'عدد تجارب الصور النشطة بلغ الحد الأقصى');
        }
        if ((await budgetCommitted(trx, since)) + input.limits.reservationUsd > input.limits.dailyBudgetUsd) {
          throw new AppError(429, 'TRYON_BUDGET_EXCEEDED', 'تم الوصول إلى ميزانية التجربة اليومية');
        }

        const [id] = await trx('image_tryon_usage').insert({
          provider: input.provider,
          model: input.model,
          product_id: input.productId,
          garment_asset_id: input.garmentAssetId,
          status: 'started',
          visitor_hash: input.visitorHash,
          ip_hash: input.ipHash,
          reserved_cost_usd: input.limits.reservationUsd,
          cost_usd: 0,
          created_at: trx.fn.now(),
        });
        return Number(id);
      } finally {
        await trx.raw('SELECT RELEASE_LOCK(?)', [LOCK_NAME]);
      }
    });
  },

  async finishGeneration(id: number, status: 'success' | 'failed', costUsd: number, durationMs: number) {
    await db('image_tryon_usage')
      .where({ id, status: 'started' })
      .update({
        status,
        cost_usd: Math.max(0, costUsd),
        duration_ms: Math.max(0, Math.round(durationMs)),
        finished_at: db.fn.now(),
      });
  },

  async limits(input: {
    visitorHash: string;
    ipHash: string;
    dailyBudgetUsd: number;
    reservationUsd: number;
  }) {
    await expireStale();
    const since = startOfUtcDay();
    const visitorSince = new Date(Date.now() - 60 * 60 * 1000);
    const [active, visitorHourly, visitorDaily, ipDaily, committed] = await Promise.all([
      db('image_tryon_usage').where({ status: 'started' }).count({ count: 'id' }).first(),
      db('image_tryon_usage')
        .where({ visitor_hash: input.visitorHash })
        .where('created_at', '>=', visitorSince)
        .whereNot('status', 'failed')
        .count({ count: 'id' })
        .first(),
      db('image_tryon_usage')
        .where({ visitor_hash: input.visitorHash })
        .where('created_at', '>=', since)
        .whereNot('status', 'failed')
        .count({ count: 'id' })
        .first(),
      db('image_tryon_usage')
        .where({ ip_hash: input.ipHash })
        .where('created_at', '>=', since)
        .whereNot('status', 'failed')
        .count({ count: 'id' })
        .first(),
      budgetCommitted(db, since),
    ]);
    return {
      activeRequests: Number(active?.count ?? 0),
      visitorRequestsThisHour: Number(visitorHourly?.count ?? 0),
      visitorRequestsToday: Number(visitorDaily?.count ?? 0),
      ipRequestsToday: Number(ipDaily?.count ?? 0),
      remainingBudgetUsd: Math.max(0, input.dailyBudgetUsd - committed),
      requestReservationUsd: input.reservationUsd,
    };
  },

  async totals(from: Date) {
    return db('image_tryon_usage')
      .where('created_at', '>=', from)
      .select(
        db.raw("COALESCE(SUM(status = 'success'), 0) as success"),
        db.raw("COALESCE(SUM(status = 'failed'), 0) as failed"),
        db.raw('COALESCE(SUM(cost_usd), 0) as cost'),
      )
      .first();
  },

  async report(from: Date, to: Date) {
    const perDay = await db('image_tryon_usage')
      .whereBetween('created_at', [from, to])
      .select(db.raw('DATE(created_at) as day'))
      .select(
        db.raw("SUM(status = 'success') as success"),
        db.raw("SUM(status = 'failed') as failed"),
        db.raw('SUM(cost_usd) as cost'),
        db.raw('AVG(duration_ms) as avg_ms'),
      )
      .groupByRaw('DATE(created_at)')
      .orderBy('day', 'desc');
    const perProduct = await db('image_tryon_usage as u')
      .leftJoin('products as p', 'p.id', 'u.product_id')
      .whereBetween('u.created_at', [from, to])
      .select('u.product_id', 'p.name_ar')
      .select(
        db.raw("SUM(u.status = 'success') as success"),
        db.raw("SUM(u.status = 'failed') as failed"),
        db.raw('SUM(u.cost_usd) as cost'),
      )
      .groupBy('u.product_id', 'p.name_ar')
      .orderBy('success', 'desc')
      .limit(50);
    const totals = await db('image_tryon_usage')
      .whereBetween('created_at', [from, to])
      .select(
        db.raw("SUM(status = 'success') as success"),
        db.raw("SUM(status = 'failed') as failed"),
        db.raw('COALESCE(SUM(cost_usd), 0) as cost'),
        db.raw('COUNT(*) as requests'),
        db.raw('AVG(duration_ms) as avg_ms'),
      )
      .first();
    const numeric = (row: Record<string, unknown>) =>
      Object.fromEntries(
        Object.entries(row).map(([key, value]) => [
          key,
          key === 'day' || key === 'name_ar' ? value : Number(value ?? 0),
        ]),
      );
    return {
      from,
      to,
      perDay: perDay.map((row) => numeric(row as Record<string, unknown>)),
      perProduct: perProduct.map((row) => numeric(row as Record<string, unknown>)),
      totals: numeric((totals ?? {}) as Record<string, unknown>),
    };
  },
};
