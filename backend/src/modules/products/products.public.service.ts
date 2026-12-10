import { notFound } from '../../core/errors.js';
import { categoriesRepo } from '../categories/categories.repository.js';
import { garmentsRepo } from '../garments/garments.repository.js';
import { toTryOnAsset } from '../garments/garments.mapper.js';
import { imagesRepo } from './images.repository.js';
import { colorsOf, toImage, toProductCard, toVariant } from './products.mapper.js';
import { productsRepo } from './products.repository.js';
import type { ListQuery } from './products.schemas.js';
import { variantsRepo } from './variants.repository.js';

async function publishedBySlug(slug: string) {
  const p = await productsRepo.findBySlug(slug);
  if (!p || !p.is_published) throw notFound('المنتج غير موجود');
  return p;
}

export const productsPublicService = {
  async list(q: ListQuery) {
    const { rows, total } = await productsRepo.list(q, { publishedOnly: true });
    return { items: rows.map(toProductCard), page: q.page, pageSize: q.pageSize, total };
  },

  async detail(slug: string) {
    const p = await publishedBySlug(slug);
    const [variants, images, approved, category] = await Promise.all([
      variantsRepo.forProduct(p.id, true),
      imagesRepo.forProduct(p.id),
      garmentsRepo.approvedForProduct(p.id),
      p.category_id ? categoriesRepo.find(p.category_id) : undefined,
    ]);
    const approvedColors = new Set(approved.map((a) => a.color_hex));
    return {
      ...toProductCard({ ...p, has_tryon: approved.length ? 1 : 0, cover_path: images[0]?.path ?? null }),
      descriptionAr: p.description_ar,
      category: category ? { id: category.id, nameAr: category.name_ar, slug: category.slug } : null,
      images: images.map(toImage),
      variants: variants.map(toVariant),
      colors: colorsOf(variants, approvedColors),
    };
  },

  async tryOnAssets(slug: string, color?: string) {
    const p = await publishedBySlug(slug);
    const assets = await garmentsRepo.approvedForProduct(p.id, color);
    return assets.map((a) => toTryOnAsset(a, p.garment_type));
  },
};
