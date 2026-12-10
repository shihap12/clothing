import { z } from 'zod';

export const imageBody = z.object({
  productId: z.coerce.number().int().positive(),
  garmentAssetId: z.coerce.number().int().positive().optional(),
  mannequinId: z.enum(['classic', 'warm', 'deep']).optional(),
  comboKey: z.string().regex(/^\d+(,\d+)*$/).max(64).optional(),
  layerOnTop: z.coerce.boolean().optional(),
});
export type ImageBody = z.infer<typeof imageBody>;

export const usageQuery = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});
export type UsageQuery = z.infer<typeof usageQuery>;
