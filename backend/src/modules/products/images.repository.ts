import { db } from '../../db/knex.js';
import type { ImageRow } from './products.types.js';

export const imagesRepo = {
  forProduct: (productId: number) =>
    db<ImageRow>('product_images').where({ product_id: productId }).orderBy(['sort_order', 'id']),
  find: (id: number) => db<ImageRow>('product_images').where({ id }).first(),
  async create(data: Omit<ImageRow, 'id'>) {
    const [id] = await db('product_images').insert(data);
    return id as number;
  },
  maxSort: async (productId: number) => {
    const row = await db('product_images').where({ product_id: productId }).max({ m: 'sort_order' }).first();
    return Number(row?.m ?? -1);
  },
  setOrder: (id: number, sort_order: number) => db('product_images').where({ id }).update({ sort_order }),
  remove: (id: number) => db('product_images').where({ id }).delete(),
};
