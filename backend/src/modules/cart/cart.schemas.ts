import { z } from 'zod';

const line = z.object({ variantId: z.number().int().positive(), qty: z.number().int().min(0).max(20) });

export const setItemBody = line;
export const itemParam = z.object({ id: z.coerce.number().int().positive() });
export const linesBody = z.object({ items: z.array(line).max(50) });

export type CartLineInput = z.infer<typeof line>;
