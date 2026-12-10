import { db } from '../../db/knex.js';

export const statsRepo = {
  orderTotals: (from?: Date) => {
    const q = db('orders').whereNot('status', 'cancelled');
    if (from) q.where('created_at', '>=', from);
    return q.count({ orders: 'id' }).sum({ revenue: 'total' }).first();
  },
  ordersByStatus: () => db('orders').select('status').count({ n: 'id' }).groupBy('status'),
};
