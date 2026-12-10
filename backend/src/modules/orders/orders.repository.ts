import type { Knex } from 'knex';
import { db } from '../../db/knex.js';
import type { AdminOrdersQuery, OrderStatus } from './orders.schemas.js';

export interface OrderRow {
  id: number;
  order_number: string;
  user_id: number;
  status: OrderStatus;
  payment_method: 'cod' | 'online';
  payment_status: 'unpaid' | 'paid' | 'refunded';
  subtotal: number;
  shipping_fee: number;
  total: number;
  currency: string;
  customer_name: string;
  customer_phone: string;
  city: string;
  address: string;
  notes: string | null;
  created_at: Date;
  updated_at: Date;
}

export const ordersRepo = {
  find: (id: number, trx: Knex = db) => trx<OrderRow>('orders').where({ id }).first(),
  items: (orderId: number) => db('order_items').where({ order_id: orderId }).orderBy('id'),
  history: (orderId: number) =>
    db('order_status_history as h')
      .leftJoin('users as u', 'u.id', 'h.changed_by')
      .where('h.order_id', orderId)
      .select('h.id', 'h.status', 'h.note', 'h.created_at', 'u.name as changed_by_name')
      .orderBy('h.id'),
  forUser: (userId: number) => db<OrderRow>('orders').where({ user_id: userId }).orderBy('id', 'desc').limit(100),
  async adminList(q: AdminOrdersQuery) {
    const base = db<OrderRow>('orders');
    if (q.status) base.where('status', q.status);
    if (q.from) base.where('created_at', '>=', q.from);
    if (q.to) base.where('created_at', '<=', q.to);
    if (q.search) {
      const s = `%${q.search.replace(/[%_\\]/g, '\\$&')}%`;
      base.where((w) => w.where('order_number', 'like', s).orWhere('customer_phone', 'like', s));
    }
    const [{ total }] = await base.clone().count({ total: 'id' });
    const rows = await base.orderBy('id', 'desc').limit(q.pageSize).offset((q.page - 1) * q.pageSize);
    return { rows, total: Number(total) };
  },
  addHistory: (trx: Knex, row: { order_id: number; status: string; changed_by: number | null; note?: string | null }) =>
    trx('order_status_history').insert({ ...row, note: row.note ?? null }),
};
