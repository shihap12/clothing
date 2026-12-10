import { z } from 'zod';

export const checkoutSchema = z.object({
  customer_name: z.string().trim().min(2, 'الاسم مطلوب'),
  customer_phone: z.string().trim().regex(/^\+?[0-9\s-]{7,20}$/, 'رقم الهاتف غير صالح'),
  city: z.string().trim().min(2, 'المدينة مطلوبة'),
  address: z.string().trim().min(4, 'العنوان مطلوب'),
  notes: z.string().trim().max(500).optional(),
  payment_method: z.enum(['cod', 'online']),
});

export type CheckoutForm = z.infer<typeof checkoutSchema>;

export function validateCheckout(values: CheckoutForm): Record<string, string> {
  const r = checkoutSchema.safeParse(values);
  if (r.success) return {};
  return Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message]));
}
