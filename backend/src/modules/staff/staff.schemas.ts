import { z } from 'zod';

export const createStaffBody = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(190),
  phone: z.string().trim().max(30).optional(),
  password: z.string().min(8).max(128),
});
export const updateStaffBody = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(30).nullable().optional(),
  is_active: z.boolean(),
  password: z.string().min(8).max(128).optional(),
});
export const idParam = z.object({ id: z.coerce.number().int().positive() });
export type CreateStaff = z.infer<typeof createStaffBody>;
export type UpdateStaff = z.infer<typeof updateStaffBody>;
