import type { OrderStatus } from './orders.schemas.js';

/** Allowed status transitions: pending → confirmed → shipped → delivered; cancel before delivery. */
const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

export const canTransition = (from: OrderStatus, to: OrderStatus) => TRANSITIONS[from].includes(to);

export const STATUS_LABEL_AR: Record<OrderStatus, string> = {
  pending: 'قيد الانتظار',
  confirmed: 'مؤكد',
  shipped: 'تم الشحن',
  delivered: 'تم التسليم',
  cancelled: 'ملغي',
};

export const formatOrderNumber = (id: number, date = new Date()) =>
  `ORD-${date.getUTCFullYear()}-${String(id).padStart(6, '0')}`;

export function computeShipping(subtotal: number, fee: number, freeThreshold: number | null) {
  return freeThreshold !== null && subtotal >= freeThreshold ? 0 : fee;
}

export const round2 = (n: number) => Math.round(n * 100) / 100;
