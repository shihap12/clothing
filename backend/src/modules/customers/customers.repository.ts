import { db } from '../../db/knex.js';

export const customersRepo = {
  async list(q: { page: number; pageSize: number; search?: string }) {
    const base = db('users as u').where('u.role', 'customer');
    if (q.search) {
      const s = `%${q.search.replace(/[%_\\]/g, '\\$&')}%`;
      base.where((w) => w.where('u.name', 'like', s).orWhere('u.email', 'like', s).orWhere('u.phone', 'like', s));
    }
    const [{ total }] = await base.clone().count({ total: 'u.id' });
    const rows = await base
      .select('u.id', 'u.name', 'u.email', 'u.phone', 'u.is_active', 'u.created_at', 'u.last_login_at')
      .select(db.raw('(SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS orders_count'))
      .select(db.raw("(SELECT COALESCE(SUM(o.total),0) FROM orders o WHERE o.user_id = u.id AND o.status <> 'cancelled') AS total_spent"))
      .orderBy('u.id', 'desc')
      .limit(q.pageSize)
      .offset((q.page - 1) * q.pageSize);
    return { rows, total: Number(total) };
  },
  find: (id: number) =>
    db('users').where({ id, role: 'customer' }).first('id', 'name', 'email', 'phone', 'is_active', 'created_at', 'last_login_at'),
};
