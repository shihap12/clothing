import type { Knex } from 'knex';
import { db } from '../../db/knex.js';
import type { GarmentAssetRow, GarmentStatus } from './garments.types.js';

export const garmentsRepo = {
  find: (id: number, trx: Knex = db) => trx<GarmentAssetRow>('garment_assets').where({ id }).first(),
  findByProductColor: (productId: number, colorHex: string) =>
    db<GarmentAssetRow>('garment_assets').where({ product_id: productId, color_hex: colorHex }).first(),
  forProduct: (productId: number) =>
    db<GarmentAssetRow>('garment_assets').where({ product_id: productId }).orderBy('id'),
  approvedForProduct: (productId: number, colorHex?: string) => {
    const q = db<GarmentAssetRow>('garment_assets').where({ product_id: productId, status: 'approved' });
    return colorHex ? q.where({ color_hex: colorHex }) : q;
  },
  async create(data: Partial<GarmentAssetRow>, trx: Knex = db) {
    const [id] = await trx('garment_assets').insert(data);
    return id as number;
  },
  update: (id: number, data: Partial<GarmentAssetRow> & Record<string, unknown>, trx: Knex = db) =>
    trx('garment_assets').where({ id }).update({ ...data, updated_at: db.fn.now() }),
  remove: (id: number) => db('garment_assets').where({ id }).delete(),
  countByStatus: (status: GarmentStatus[]) =>
    db('garment_assets').whereIn('status', status).count({ n: 'id' }).first(),
  pending: () =>
    db('garment_assets as g')
      .join('products as p', 'p.id', 'g.product_id')
      .whereIn('g.status', ['draft', 'rejected'])
      .select('g.id', 'g.status', 'g.color_name_ar', 'g.color_hex', 'p.id as product_id', 'p.name_ar')
      .orderBy('g.updated_at', 'desc')
      .limit(20),
};
