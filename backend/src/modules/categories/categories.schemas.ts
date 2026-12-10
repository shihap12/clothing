import { z } from 'zod';

export const categoryBody = z.object({
  name_ar: z.string().trim().min(1).max(120),
  slug: z.string().trim().max(140).optional(),
  parent_id: z.number().int().positive().nullable().optional(),
  sort_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
});
export const idParam = z.object({ id: z.coerce.number().int().positive() });
export type CategoryBody = z.infer<typeof categoryBody>;
