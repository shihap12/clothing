import { conflict, notFound } from '../../core/errors.js';
import { slugify } from '../../core/slug.js';
import type { CategoryBody } from './categories.schemas.js';
import { categoriesRepo } from './categories.repository.js';

const toDto = (c: { id: number; name_ar: string; slug: string; parent_id: number | null; sort_order: number; is_active: number }) => ({
  id: c.id,
  nameAr: c.name_ar,
  slug: c.slug,
  parentId: c.parent_id,
  sortOrder: c.sort_order,
  isActive: Boolean(c.is_active),
});

export const categoriesService = {
  async list(onlyActive = true) {
    return (await categoriesRepo.list(onlyActive)).map(toDto);
  },
  async create(body: CategoryBody) {
    const slug = slugify(body.slug || body.name_ar);
    if (await categoriesRepo.findBySlug(slug)) throw conflict('المعرّف (slug) مستخدم');
    const id = await categoriesRepo.create({ ...body, slug, is_active: body.is_active ? 1 : 0 });
    return toDto((await categoriesRepo.find(id))!);
  },
  async update(id: number, body: CategoryBody) {
    const existing = await categoriesRepo.find(id);
    if (!existing) throw notFound('التصنيف غير موجود');
    const slug = slugify(body.slug || body.name_ar);
    const clash = await categoriesRepo.findBySlug(slug);
    if (clash && clash.id !== id) throw conflict('المعرّف (slug) مستخدم');
    if (body.parent_id === id) throw conflict('لا يمكن أن يكون التصنيف أباً لنفسه');
    await categoriesRepo.update(id, { ...body, slug, is_active: body.is_active ? 1 : 0 });
    return toDto((await categoriesRepo.find(id))!);
  },
  async remove(id: number) {
    if (!(await categoriesRepo.remove(id))) throw notFound('التصنيف غير موجود');
  },
};
