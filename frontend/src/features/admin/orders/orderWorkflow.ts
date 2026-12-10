import type { OrderStatus } from '@/types/order';

/** Mirrors the server workflow (the server is the source of truth). */
export const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

export function customerWhatsappLink(phone: string, orderNumber: string): string {
  const digits = phone.replace(/[^0-9]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(`مرحباً، بخصوص طلبك رقم ${orderNumber}`)}`;
}
