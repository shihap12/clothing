import { api } from '@/lib/apiClient';
import type { CheckoutInput, OrderDetail, OrderSummary } from '@/types/order';

export const ordersApi = {
  create: (input: CheckoutInput) => api.post<{ order: OrderDetail; redirectUrl: string | null }>('/orders', input),
  mine: () => api.get<{ items: OrderSummary[] }>('/orders/mine').then((r) => r.items),
  get: (id: number) => api.get<{ order: OrderDetail }>(`/orders/${id}`).then((r) => r.order),
};
