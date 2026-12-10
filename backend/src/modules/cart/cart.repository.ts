import { db } from '../../db/knex.js';

export interface CartLineRow {
  id: number | null;
  variant_id: number;
  qty: number;
  product_id: number;
  slug: string;
  name_ar: string;
  is_published: number;
  base_price: number;
  price_override: number | null;
  color_name_ar: string;
  color_hex: string;
  size: string;
  stock_qty: number;
  is_active: number;
  cover_path: string | null;
}

const lineColumns = [
  'v.id as variant_id',
  'p.id as product_id',
  'p.slug',
  'p.name_ar',
  'p.is_published',
  'p.base_price',
  'v.price_override',
  'v.color_name_ar',
  'v.color_hex',
  'v.size',
  'v.stock_qty',
  'v.is_active',
  db.raw('(SELECT pi.path FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.sort_order, pi.id LIMIT 1) AS cover_path'),
];

export const cartRepo = {
  async ensureCart(userId: number): Promise<number> {
    const existing = await db('carts').where({ user_id: userId }).first('id');
    if (existing) return existing.id;
    await db('carts').insert({ user_id: userId }).onConflict('user_id').ignore();
    return (await db('carts').where({ user_id: userId }).first('id')).id;
  },
  lines: (cartId: number): Promise<CartLineRow[]> =>
    db('cart_items as ci')
      .join('product_variants as v', 'v.id', 'ci.variant_id')
      .join('products as p', 'p.id', 'v.product_id')
      .where('ci.cart_id', cartId)
      .select('ci.id', 'ci.qty', ...lineColumns)
      .orderBy('ci.id'),
  variantLines: (variantIds: number[]): Promise<Omit<CartLineRow, 'id' | 'qty'>[]> =>
    db('product_variants as v').join('products as p', 'p.id', 'v.product_id').whereIn('v.id', variantIds).select(...lineColumns),
  setQty: async (cartId: number, variantId: number, qty: number) => {
    if (qty <= 0) return db('cart_items').where({ cart_id: cartId, variant_id: variantId }).delete();
    return db('cart_items').insert({ cart_id: cartId, variant_id: variantId, qty }).onConflict(['cart_id', 'variant_id']).merge(['qty', 'updated_at']);
  },
  removeItem: (cartId: number, itemId: number) => db('cart_items').where({ cart_id: cartId, id: itemId }).delete(),
  clear: (cartId: number) => db('cart_items').where({ cart_id: cartId }).delete(),
  existingQty: async (cartId: number, variantId: number) =>
    Number((await db('cart_items').where({ cart_id: cartId, variant_id: variantId }).first('qty'))?.qty ?? 0),
};
