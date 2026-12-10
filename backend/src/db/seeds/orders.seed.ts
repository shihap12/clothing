import type { Knex } from 'knex';
import { formatOrderNumber } from '../../modules/orders/orderWorkflow.js';

/** A few historical demo orders (stock is not decremented for seeded history). */
export async function seedOrders(knex: Knex, customerIds: number[]) {
  const variants = await knex('product_variants as v').join('products as p', 'p.id', 'v.product_id').select('v.*', 'p.name_ar', 'p.base_price').limit(6);
  const statuses = ['delivered', 'shipped', 'pending'] as const;
  for (const [i, userId] of customerIds.entries()) {
    const v = variants[i * 2];
    const qty = 1 + (i % 2);
    const subtotal = Number(v.base_price) * qty;
    const [id] = await knex('orders').insert({
      user_id: userId,
      status: statuses[i % statuses.length],
      payment_method: 'cod',
      payment_status: statuses[i % statuses.length] === 'delivered' ? 'paid' : 'unpaid',
      subtotal,
      shipping_fee: 20,
      total: subtotal + 20,
      currency: 'ILS',
      customer_name: 'عميل تجريبي',
      customer_phone: `059000000${i}`,
      city: 'رام الله',
      address: 'شارع تجريبي، بناية 1',
    });
    await knex('orders').where({ id }).update({ order_number: formatOrderNumber(id) });
    await knex('order_items').insert({
      order_id: id, variant_id: v.id, product_id: v.product_id, product_name_snapshot: v.name_ar,
      color_snapshot: v.color_name_ar, size_snapshot: v.size, unit_price: v.base_price, qty, line_total: subtotal,
    });
    await knex('order_status_history').insert({ order_id: id, status: statuses[i % statuses.length], changed_by: null });
  }
}
