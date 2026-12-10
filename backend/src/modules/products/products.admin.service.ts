import { conflict, notFound } from '../../core/errors.js';
import { slugify } from '../../core/slug.js';
import { toAdminGarment } from '../garments/garments.mapper.js';
import { garmentsRepo } from '../garments/garments.repository.js';
import { imagesRepo } from './images.repository.js';
import { toImage, toProductCard, toVariant } from './products.mapper.js';
import { productsRepo } from './products.repository.js';
import type { AdminListQuery, ProductBody, VariantBody } from './products.schemas.js';
import { variantsRepo } from './variants.repository.js';

async function mustExist(id: number) {
  const p = await productsRepo.findById(id);
  if (!p) throw notFound('المنتج غير موجود');
  return p;
}

async function uniqueSlug(base: string, exceptId?: number) {
  let slug = slugify(base) || 'product';
  for (let i = 2; await productsRepo.slugTaken(slug, exceptId); i++) slug = `${slugify(base)}-${i}`;
  return slug;
}

const toRow = (b: ProductBody) => ({
  name_ar: b.name_ar,
  category_id: b.category_id ?? null,
  description_ar: b.description_ar ?? null,
  base_price: b.base_price,
  compare_at_price: b.compare_at_price ?? null,
  garment_type: b.garment_type,
  is_published: b.is_published ? 1 : 0,
  is_featured: b.is_featured ? 1 : 0,
});

export const productsAdminService = {
  async list(q: AdminListQuery) {
    const { rows, total } = await productsRepo.list(q, { publishedOnly: false });
    return { items: rows.map(toProductCard), page: q.page, pageSize: q.pageSize, total };
  },

  async get(id: number) {
    const p = await mustExist(id);
    const [variants, images, garments] = await Promise.all([
      variantsRepo.forProduct(id),
      imagesRepo.forProduct(id),
      garmentsRepo.forProduct(id),
    ]);
    return {
      ...toProductCard({ ...p, has_tryon: garments.some((g) => g.status === 'approved') ? 1 : 0, cover_path: images[0]?.path ?? null }),
      categoryId: p.category_id,
      descriptionAr: p.description_ar,
      images: images.map(toImage),
      variants: variants.map(toVariant),
      garments: garments.map(toAdminGarment),
    };
  },

  async create(body: ProductBody, userId: number) {
    const slug = await uniqueSlug(body.slug || body.name_ar);
    const id = await productsRepo.create({ ...toRow(body), slug, created_by: userId } as never);
    return this.get(id);
  },

  async update(id: number, body: ProductBody) {
    await mustExist(id);
    const slug = body.slug ? slugify(body.slug) : undefined;
    if (slug && (await productsRepo.slugTaken(slug, id))) throw conflict('المعرّف (slug) مستخدم');
    await productsRepo.update(id, { ...toRow(body), ...(slug ? { slug } : {}) } as never);
    return this.get(id);
  },

  async setPublished(id: number, published: boolean) {
    await mustExist(id);
    await productsRepo.update(id, { is_published: published ? 1 : 0 });
    return this.get(id);
  },

  async remove(id: number) {
    await mustExist(id);
    await productsRepo.remove(id);
  },

  async addVariant(productId: number, body: VariantBody) {
    await mustExist(productId);
    if (await variantsRepo.skuTaken(body.sku)) throw conflict('رمز SKU مستخدم');
    const asset = await garmentsRepo.findByProductColor(productId, body.color_hex);
    try {
      const id = await variantsRepo.create({
        ...body,
        product_id: productId,
        price_override: body.price_override ?? null,
        fit_scale: body.fit_scale ?? null,
        is_active: body.is_active ? 1 : 0,
        garment_asset_id: asset?.id ?? null,
      });
      return toVariant((await variantsRepo.find(id))!);
    } catch (e) {
      if ((e as { code?: string }).code === 'ER_DUP_ENTRY') throw conflict('هذا اللون والمقاس موجودان مسبقاً');
      throw e;
    }
  },

  async updateVariant(productId: number, variantId: number, body: VariantBody) {
    const v = await variantsRepo.find(variantId);
    if (!v || v.product_id !== productId) throw notFound('المتغيّر غير موجود');
    if (await variantsRepo.skuTaken(body.sku, variantId)) throw conflict('رمز SKU مستخدم');
    const asset = await garmentsRepo.findByProductColor(productId, body.color_hex);
    try {
      await variantsRepo.update(variantId, {
        ...body,
        price_override: body.price_override ?? null,
        fit_scale: body.fit_scale ?? null,
        is_active: body.is_active ? 1 : 0,
        garment_asset_id: asset?.id ?? null,
      });
    } catch (e) {
      if ((e as { code?: string }).code === 'ER_DUP_ENTRY') throw conflict('هذا اللون والمقاس موجودان مسبقاً');
      throw e;
    }
    return toVariant((await variantsRepo.find(variantId))!);
  },

  async removeVariant(productId: number, variantId: number) {
    const v = await variantsRepo.find(variantId);
    if (!v || v.product_id !== productId) throw notFound('المتغيّر غير موجود');
    await variantsRepo.remove(variantId);
  },
};
