import { getPaymentProvider } from '../../adapters/payment/index.js';
import { AppError, forbidden, notFound } from '../../core/errors.js';
import { db } from '../../db/knex.js';
import type { AuthUser } from '../auth/auth.types.js';
import { cartService, unitPriceOf } from '../cart/cart.service.js';
import { settingsService } from '../settings/settings.service.js';
import { canTransition, computeShipping, formatOrderNumber, round2 } from './orderWorkflow.js';
import { toOrderItem, toOrderSummary } from './orders.mapper.js';
import { ordersNotify } from './orders.notify.js';
import { ordersRepo, type OrderRow } from './orders.repository.js';
import type { CreateOrderInput, OrderStatus } from './orders.schemas.js';

interface LockedVariant {
  id: number;
  product_id: number;
  stock_qty: number;
  is_active: number;
  price_override: number | null;
  color_name_ar: string;
  size: string;
  base_price: number;
  name_ar: string;
  is_published: number;
}

function mergeLines(items: CreateOrderInput['items']) {
  const map = new Map<number, number>();
  for (const i of items) map.set(i.variantId, (map.get(i.variantId) ?? 0) + i.qty);
  return [...map.entries()].map(([variantId, qty]) => ({ variantId, qty }));
}

export const ordersService = {
  /** Places an order: prices recomputed server-side, stock checked and decremented atomically. */
  async create(userId: number, input: CreateOrderInput) {
    const settings = await settingsService.get();
    if (!settings.payment_methods[input.payment_method]) {
      throw new AppError(400, 'PAYMENT_UNAVAILABLE', 'طريقة الدفع غير متاحة');
    }
    const payment = getPaymentProvider(input.payment_method);
    if (!payment.available) throw new AppError(400, 'PAYMENT_UNAVAILABLE', 'طريقة الدفع غير متاحة');
    const lines = mergeLines(input.items);

    const orderId = await db.transaction(async (trx) => {
      const variants: LockedVariant[] = await trx('product_variants as v')
        .join('products as p', 'p.id', 'v.product_id')
        .whereIn('v.id', lines.map((l) => l.variantId))
        .forUpdate()
        .select('v.id', 'v.product_id', 'v.stock_qty', 'v.is_active', 'v.price_override', 'v.color_name_ar', 'v.size', 'p.base_price', 'p.name_ar', 'p.is_published');
      const byId = new Map(variants.map((v) => [v.id, v]));
      const problems: { variantId: number; reason: string }[] = [];
      for (const l of lines) {
        const v = byId.get(l.variantId);
        if (!v || !v.is_active || !v.is_published) problems.push({ variantId: l.variantId, reason: 'unavailable' });
        else if (v.stock_qty < l.qty) problems.push({ variantId: l.variantId, reason: 'out_of_stock' });
      }
      if (problems.length) throw new AppError(409, 'STOCK', 'بعض المنتجات غير متوفرة بالكمية المطلوبة', problems);

      const priced = lines.map((l) => {
        const v = byId.get(l.variantId)!;
        const unit = unitPriceOf(v);
        return { v, qty: l.qty, unit, lineTotal: round2(unit * l.qty) };
      });
      const subtotal = round2(priced.reduce((s, p) => s + p.lineTotal, 0));
      const shipping = computeShipping(subtotal, settings.shipping_fee, settings.free_shipping_threshold);

      const [id] = await trx('orders').insert({
        user_id: userId,
        status: 'pending',
        payment_method: input.payment_method,
        payment_status: 'unpaid',
        subtotal,
        shipping_fee: shipping,
        total: round2(subtotal + shipping),
        currency: settings.currency,
        customer_name: input.customer_name,
        customer_phone: input.customer_phone,
        city: input.city,
        address: input.address,
        notes: input.notes ?? null,
      });
      await trx('orders').where({ id }).update({ order_number: formatOrderNumber(id) });
      await trx('order_items').insert(
        priced.map((p) => ({
          order_id: id,
          variant_id: p.v.id,
          product_id: p.v.product_id,
          product_name_snapshot: p.v.name_ar,
          color_snapshot: p.v.color_name_ar,
          size_snapshot: p.v.size,
          unit_price: p.unit,
          qty: p.qty,
          line_total: p.lineTotal,
        })),
      );
      for (const p of priced) {
        await trx('product_variants').where({ id: p.v.id }).decrement('stock_qty', p.qty);
      }
      await ordersRepo.addHistory(trx, { order_id: id, status: 'pending', changed_by: userId });
      return id as number;
    });

    const order = (await ordersRepo.find(orderId))!;
    const init = await payment.initiate({ id: order.id, orderNumber: order.order_number, total: Number(order.total), currency: order.currency });
    await cartService.clear(userId);
    void ordersNotify.newOrder(order);
    return { order: await this.detail(orderId), redirectUrl: init.redirectUrl ?? null };
  },

  async mine(userId: number) {
    return (await ordersRepo.forUser(userId)).map(toOrderSummary);
  },

  async detail(id: number) {
    const order = await ordersRepo.find(id);
    if (!order) throw notFound('الطلب غير موجود');
    const [items, history] = await Promise.all([ordersRepo.items(id), ordersRepo.history(id)]);
    return { ...toOrderSummary(order), items: items.map(toOrderItem), history };
  },

  async detailFor(user: AuthUser, id: number) {
    const order = await ordersRepo.find(id);
    if (!order) throw notFound('الطلب غير موجود');
    if (user.role === 'customer' && order.user_id !== user.id) throw forbidden();
    return this.detail(id);
  },

  /** Status workflow with history; cancelling restores stock in the same transaction. */
  async changeStatus(id: number, to: OrderStatus, userId: number, note?: string) {
    await db.transaction(async (trx) => {
      const order = await trx<OrderRow>('orders').where({ id }).forUpdate().first();
      if (!order) throw notFound('الطلب غير موجود');
      if (!canTransition(order.status, to)) {
        throw new AppError(409, 'INVALID_TRANSITION', 'لا يمكن تغيير الحالة بهذا الترتيب');
      }
      if (to === 'cancelled') {
        const items = await trx('order_items').where({ order_id: id }).whereNotNull('variant_id');
        for (const i of items) await trx('product_variants').where({ id: i.variant_id }).increment('stock_qty', i.qty);
      }
      await trx('orders').where({ id }).update({ status: to, updated_at: trx.fn.now() });
      await ordersRepo.addHistory(trx, { order_id: id, status: to, changed_by: userId, note });
    });
    void ordersNotify.statusChanged((await ordersRepo.find(id))!);
    return this.detail(id);
  },

  async setPaid(id: number, paid: boolean, userId: number) {
    const order = await ordersRepo.find(id);
    if (!order) throw notFound('الطلب غير موجود');
    await db.transaction(async (trx) => {
      await trx('orders').where({ id }).update({ payment_status: paid ? 'paid' : 'unpaid', updated_at: trx.fn.now() });
      await ordersRepo.addHistory(trx, { order_id: id, status: order.status, changed_by: userId, note: paid ? 'تم تسجيل الدفع' : 'إلغاء تسجيل الدفع' });
    });
    return this.detail(id);
  },
};
