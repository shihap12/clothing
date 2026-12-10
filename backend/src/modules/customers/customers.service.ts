import { notFound } from '../../core/errors.js';
import { toOrderSummary } from '../orders/orders.mapper.js';
import { ordersRepo } from '../orders/orders.repository.js';
import { customersRepo } from './customers.repository.js';
import type { CustomersListQuery } from './customers.schemas.js';

const toDto = (r: Record<string, unknown>) => ({
  ...r,
  is_active: Boolean(r.is_active),
  orders_count: Number(r.orders_count ?? 0),
  total_spent: Number(r.total_spent ?? 0),
});

export const customersService = {
  async list(q: CustomersListQuery) {
    const { rows, total } = await customersRepo.list(q);
    return { items: rows.map(toDto), page: q.page, pageSize: q.pageSize, total };
  },
  async detail(id: number) {
    const customer = await customersRepo.find(id);
    if (!customer) throw notFound('العميل غير موجود');
    const orders = (await ordersRepo.forUser(id)).map(toOrderSummary);
    return { customer: { ...customer, is_active: Boolean(customer.is_active) }, orders };
  },
};
