import { z } from 'zod';

export const idParam = z.object({ id: z.coerce.number().int().positive() });

export const uploadBody = z.object({
  color_hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'لون غير صالح').transform((s) => s.toLowerCase()),
  color_name_ar: z.string().trim().max(60).optional(),
});

export type UploadBody = z.infer<typeof uploadBody>;
