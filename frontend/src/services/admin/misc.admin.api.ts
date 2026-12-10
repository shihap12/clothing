import { api } from '@/lib/apiClient';
import type { CustomerRow, DashboardStats, StaffMember, UsageReport } from '@/types/admin';
import type { Category } from '@/types/catalog';
import type { Paged } from '@/types/common';
import type { OrderDetail, OrderStatus, OrderSummary } from '@/types/order';
import type { AdminSettings } from '@/types/settings';

export interface CategoryInput {
  name_ar: string;
  slug?: string;
  parent_id: number | null;
  sort_order: number;
  is_active: boolean;
}

export const categoriesAdminApi = {
  list: () => api.get<{ items: Category[] }>('/admin/categories').then((r) => r.items),
  create: (c: CategoryInput) => api.post<{ item: Category }>('/admin/categories', c).then((r) => r.item),
  update: (id: number, c: CategoryInput) => api.put<{ item: Category }>(`/admin/categories/${id}`, c).then((r) => r.item),
  remove: (id: number) => api.del(`/admin/categories/${id}`),
};

export const ordersAdminApi = {
  list: (q: Record<string, string | number | undefined>) => api.get<Paged<OrderSummary>>('/admin/orders', q),
  get: (id: number) => api.get<{ order: OrderDetail }>(`/admin/orders/${id}`).then((r) => r.order),
  setStatus: (id: number, status: OrderStatus, note?: string) => api.put<{ order: OrderDetail }>(`/admin/orders/${id}/status`, { status, note }).then((r) => r.order),
  setPaid: (id: number, paid: boolean) => api.put<{ order: OrderDetail }>(`/admin/orders/${id}/paid`, { paid }).then((r) => r.order),
};

export const customersAdminApi = {
  list: (q: Record<string, string | number | undefined>) => api.get<Paged<CustomerRow>>('/admin/customers', q),
  get: (id: number) => api.get<{ customer: CustomerRow; orders: OrderSummary[] }>(`/admin/customers/${id}`),
};

export const staffAdminApi = {
  list: () => api.get<{ items: StaffMember[] }>('/admin/staff').then((r) => r.items),
  create: (s: { name: string; email: string; phone?: string; password: string }) => api.post<{ item: StaffMember }>('/admin/staff', s).then((r) => r.item),
  update: (id: number, s: { name: string; phone: string | null; is_active: boolean; password?: string }) =>
    api.put<{ item: StaffMember }>(`/admin/staff/${id}`, s).then((r) => r.item),
  remove: (id: number) => api.del(`/admin/staff/${id}`),
};

export const settingsAdminApi = {
  get: () => api.get<{ settings: AdminSettings }>('/admin/settings').then((r) => r.settings),
  update: (s: Partial<AdminSettings>) => api.put<{ settings: AdminSettings }>('/admin/settings', s).then((r) => r.settings),
};

export const statsAdminApi = {
  dashboard: () => api.get<{ stats: DashboardStats }>('/admin/stats').then((r) => r.stats),
  usage: (from?: string, to?: string) => api.get<UsageReport>('/admin/tryon/usage', { from, to }),
};
