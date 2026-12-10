import { z } from 'zod';

export const ORDER_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const createOrderBody = z.object({
  items: z
    .array(z.object({ variantId: z.number().int().positive(), qty: z.number().int().min(1).max(20) }))
    .min(1, 'السلة فارغة')
    .max(50),
  customer_name: z.string().trim().min(2).max(120),
  customer_phone: z.string().trim().regex(/^\+?[0-9\s-]{7,20}$/, 'رقم الهاتف غير صالح'),
  city: z.string().trim().min(2).max(80),
  address: z.string().trim().min(4).max(300),
  notes: z.string().trim().max(500).optional(),
  payment_method: z.enum(['cod', 'online']).default('cod'),
});
export type CreateOrderInput = z.infer<typeof createOrderBody>;

export const idParam = z.object({ id: z.coerce.number().int().positive() });

export const adminOrdersQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(ORDER_STATUSES).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  search: z.string().trim().max(40).optional(),
});
export type AdminOrdersQuery = z.infer<typeof adminOrdersQuery>;

export const statusBody = z.object({ status: z.enum(ORDER_STATUSES), note: z.string().trim().max(300).optional() });
export const paidBody = z.object({ paid: z.boolean() });
