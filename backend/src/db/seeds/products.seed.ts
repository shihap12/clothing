import type { Knex } from 'knex';
import { PRODUCTS } from './catalog.seed.js';

/** Creates demo products and variants without synthetic try-on garment assets. */
export async function seedProducts(knex: Knex, categoryIds: Record<string, number>, ownerId: number) {
  let sku = 1000;
  for (const p of PRODUCTS) {
    const [productId] = await knex('products').insert({
      category_id: categoryIds[p.category],
      name_ar: p.nameAr,
      slug: p.slug,
      description_ar: p.description,
      base_price: p.price,
      compare_at_price: p.compareAt ?? null,
      garment_type: p.garmentType,
      is_published: true,
      is_featured: Boolean(p.featured),
      created_by: ownerId,
    });
    for (const color of p.colors) {
      for (const size of p.sizes) {
        await knex('product_variants').insert({
          product_id: productId,
          color_name_ar: color.nameAr,
          color_hex: color.hex,
          size,
          sku: `SKU-${sku++}`,
          stock_qty: size === p.sizes[p.sizes.length - 1] ? 2 : 12,
          garment_asset_id: null,
          is_active: true,
        });
      }
    }
  }
}
