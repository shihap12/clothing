import { z } from 'zod';

const scale = z.number().min(0.8).max(1.4);

export const settingsUpdateSchema = z
  .object({
    store_name: z.string().trim().min(1).max(80),
    logo_path: z.string().max(500).nullable(),
    currency: z.string().length(3).toUpperCase(),
    whatsapp_number: z.string().trim().regex(/^\+?[0-9]{0,20}$/, 'رقم غير صالح'),
    shipping_fee: z.number().min(0).max(10000),
    free_shipping_threshold: z.number().min(0).max(1_000_000).nullable(),
    payment_methods: z.object({ cod: z.boolean(), online: z.boolean(), whatsapp_order: z.boolean() }),
    image_tryon_enabled: z.boolean(),
    image_tryon_daily_budget_usd: z.number().min(0).max(1_000_000),
    image_tryon_visitor_hourly_limit: z.number().int().min(1).max(10_000),
    image_tryon_visitor_daily_limit: z.number().int().min(1).max(10_000),
    image_tryon_ip_daily_limit: z.number().int().min(1).max(100_000),
    image_tryon_max_concurrent_requests: z.number().int().min(1).max(1_000),
    size_fit_scales: z.record(z.string().max(10), scale),
    contact_info: z.object({
      phone: z.string().max(40),
      email: z.string().max(190),
      address: z.string().max(300),
      hours: z.string().max(200),
    }),
    pages: z.object({ about: z.string().max(20000), contact: z.string().max(20000), policies: z.string().max(20000) }),
    accent_color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    western_digits: z.boolean(),
    notify_owner_new_order: z.boolean(),
    notify_customer_status: z.boolean(),
  })
  .partial()
  .strict();

export type SettingsUpdate = z.infer<typeof settingsUpdateSchema>;
