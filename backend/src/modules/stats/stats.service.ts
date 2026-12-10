import { garmentsRepo } from '../garments/garments.repository.js';
import { variantsRepo } from '../products/variants.repository.js';
import { startOfUtcDay, usageRepo } from '../tryon/usage.repository.js';
import { statsRepo } from './stats.repository.js';

const LOW_STOCK_THRESHOLD = 3;

export const statsService = {
  async dashboard() {
    const today = startOfUtcDay();
    const monthStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
    const [todayOrders, allOrders, byStatus, lowStock, pendingGarments, aiToday, aiMonth] = await Promise.all([
      statsRepo.orderTotals(today),
      statsRepo.orderTotals(),
      statsRepo.ordersByStatus(),
      variantsRepo.lowStock(LOW_STOCK_THRESHOLD),
      garmentsRepo.pending(),
      usageRepo.totals(today),
      usageRepo.totals(monthStart),
    ]);
    const n = (v: unknown) => Number(v ?? 0);
    return {
      orders: {
        today: n(todayOrders?.orders),
        total: n(allOrders?.orders),
        revenueToday: n(todayOrders?.revenue),
        revenueTotal: n(allOrders?.revenue),
        byStatus: Object.fromEntries((byStatus as { status: string; n: unknown }[]).map((r) => [r.status, n(r.n)])),
      },
      lowStock,
      pendingGarments,
      ai: {
        today: { success: n(aiToday?.success), failed: n(aiToday?.failed), cost: n(aiToday?.cost) },
        month: { success: n(aiMonth?.success), failed: n(aiMonth?.failed), cost: n(aiMonth?.cost) },
      },
    };
  },
};
