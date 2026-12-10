import { z } from 'zod';

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'لون غير صالح').transform((s) => s.toLowerCase());
const money = z.number().min(0).max(1_000_000);

export const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(60).default(24),
  category: z.string().max(140).optional(),
  size: z.string().max(10).optional(),
  color: hex.optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  hasTryOn: z.enum(['true', 'false']).optional().transform((v) => (v === undefined ? undefined : v === 'true')),
  featured: z.enum(['true', 'false']).optional().transform((v) => (v === undefined ? undefined : v === 'true')),
  search: z.string().trim().max(100).optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc']).default('newest'),
});
export type ListQuery = z.infer<typeof listQuery>;

export const adminListQuery = listQuery.extend({
  status: z.enum(['published', 'draft', 'tryon_ready']).optional(),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export type AdminListQuery = z.infer<typeof adminListQuery>;

export const slugParam = z.object({ slug: z.string().min(1).max(220) });
export const idParam = z.object({ id: z.coerce.number().int().positive() });
export const productVariantParams = z.object({
  id: z.coerce.number().int().positive(),
  variantId: z.coerce.number().int().positive(),
});
export const productImageParams = z.object({
  id: z.coerce.number().int().positive(),
  imageId: z.coerce.number().int().positive(),
});
export const colorQuery = z.object({ color: hex.optional() });

export const productBody = z.object({
  name_ar: z.string().trim().min(1).max(200),
  slug: z.string().trim().max(220).optional(),
  category_id: z.number().int().positive().nullable().optional(),
  description_ar: z.string().max(10000).nullable().optional(),
  base_price: money,
  compare_at_price: money.nullable().optional(),
  garment_type: z.enum(['top', 'dress', 'bottom', 'other']),
  is_published: z.boolean().default(false),
  is_featured: z.boolean().default(false),
});
export type ProductBody = z.infer<typeof productBody>;

export const variantBody = z.object({
  color_name_ar: z.string().trim().min(1).max(60),
  color_hex: hex,
  size: z.string().trim().min(1).max(10),
  sku: z.string().trim().min(1).max(60),
  price_override: money.nullable().optional(),
  stock_qty: z.number().int().min(0).max(1_000_000),
  fit_scale: z.number().min(0.8).max(1.4).nullable().optional(),
  is_active: z.boolean().default(true),
});
export type VariantBody = z.infer<typeof variantBody>;

export const publishBody = z.object({ is_published: z.boolean() });
export const reorderBody = z.object({ order: z.array(z.number().int().positive()).max(50) });
export const imageMetaBody = z.object({ alt_ar: z.string().max(200).optional() });
