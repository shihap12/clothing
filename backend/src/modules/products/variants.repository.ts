import type { Knex } from 'knex';
import { db } from '../../db/knex.js';
import type { VariantRow } from './products.types.js';

export const variantsRepo = {
  forProduct: (productId: number, activeOnly = false) => {
    const q = db<VariantRow>('product_variants').where({ product_id: productId }).orderBy(['color_hex', 'id']);
    return activeOnly ? q.where('is_active', true) : q;
  },
  find: (id: number, trx: Knex = db) => trx<VariantRow>('product_variants').where({ id }).first(),
  findMany: (ids: number[], trx: Knex = db) => trx<VariantRow>('product_variants').whereIn('id', ids),
  async create(data: Partial<VariantRow>) {
    const [id] = await db('product_variants').insert(data);
    return id as number;
  },
  update: (id: number, data: Partial<VariantRow>) =>
    db('product_variants').where({ id }).update({ ...data, updated_at: db.fn.now() }),
  remove: (id: number) => db('product_variants').where({ id }).delete(),
  linkAsset: (productId: number, colorHex: string, assetId: number | null) =>
    db('product_variants').where({ product_id: productId, color_hex: colorHex }).update({ garment_asset_id: assetId }),
  skuTaken: async (sku: string, exceptId?: number) => {
    const row = await db('product_variants').where({ sku }).first('id');
    return Boolean(row && row.id !== exceptId);
  },
  lowStock: (threshold: number) =>
    db('product_variants as v')
      .join('products as p', 'p.id', 'v.product_id')
      .where('v.is_active', true)
      .where('v.stock_qty', '<=', threshold)
      .select('v.id', 'v.sku', 'v.size', 'v.color_name_ar', 'v.stock_qty', 'p.name_ar', 'p.id as product_id')
      .orderBy('v.stock_qty')
      .limit(20),
};
