import type { Knex } from 'knex';
import { db } from '../../db/knex.js';
import type { AdminListQuery, ListQuery } from './products.schemas.js';
import type { ProductRow } from './products.types.js';

const approvedAssetExists = (q: Knex.QueryBuilder) =>
  q.select(db.raw('1')).from('garment_assets as ga').whereRaw('ga.product_id = p.id').where('ga.status', 'approved');

function applyFilters(q: Knex.QueryBuilder, f: ListQuery | AdminListQuery) {
  if (f.category) {
    q.join('categories as c', 'c.id', 'p.category_id').where((w) =>
      w.where('c.slug', f.category!).orWhereIn('c.parent_id', db('categories').select('id').where('slug', f.category!)),
    );
  }
  if (f.search) q.where('p.name_ar', 'like', `%${f.search.replace(/[%_\\]/g, '\\$&')}%`);
  if (f.minPrice !== undefined) q.where('p.base_price', '>=', f.minPrice);
  if (f.maxPrice !== undefined) q.where('p.base_price', '<=', f.maxPrice);
  if (f.featured !== undefined) q.where('p.is_featured', f.featured);
  if (f.size || f.color) {
    q.whereExists((s) => {
      s.select(db.raw('1')).from('product_variants as v').whereRaw('v.product_id = p.id').where('v.is_active', true);
      if (f.size) s.where('v.size', f.size);
      if (f.color) s.where('v.color_hex', f.color);
    });
  }
  if (f.hasTryOn === true) q.whereExists(approvedAssetExists);
  if (f.hasTryOn === false) q.whereNotExists(approvedAssetExists);
  return q;
}

const sortMap = {
  newest: ['p.created_at', 'desc'],
  price_asc: ['p.base_price', 'asc'],
  price_desc: ['p.base_price', 'desc'],
} as const;

export const productsRepo = {
  async list(f: ListQuery | AdminListQuery, opts: { publishedOnly: boolean }) {
    const base = applyFilters(db('products as p'), f);
    if (opts.publishedOnly) base.where('p.is_published', true);
    const status = (f as AdminListQuery).status;
    if (status === 'published') base.where('p.is_published', true);
    if (status === 'draft') base.where('p.is_published', false);
    if (status === 'tryon_ready') base.whereExists(approvedAssetExists);
    const [{ total }] = await base.clone().count({ total: 'p.id' });
    const [col, dir] = sortMap[f.sort];
    const rows: (ProductRow & { has_tryon: number; cover_path: string | null })[] = await base
      .select('p.*')
      .select(db.raw('EXISTS(SELECT 1 FROM garment_assets ga WHERE ga.product_id = p.id AND ga.status = ?) AS has_tryon', ['approved']))
      .select(db.raw('(SELECT pi.path FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.sort_order, pi.id LIMIT 1) AS cover_path'))
      .orderBy(col, dir)
      .orderBy('p.id', 'desc')
      .limit(f.pageSize)
      .offset((f.page - 1) * f.pageSize);
    return { rows, total: Number(total) };
  },
  findBySlug: (slug: string) => db<ProductRow>('products').where({ slug }).first(),
  findById: (id: number) => db<ProductRow>('products').where({ id }).first(),
  async create(data: Partial<ProductRow>) {
    const [id] = await db('products').insert(data);
    return id as number;
  },
  update: (id: number, data: Partial<ProductRow>) => db('products').where({ id }).update({ ...data, updated_at: db.fn.now() }),
  remove: (id: number) => db('products').where({ id }).delete(),
  slugTaken: async (slug: string, exceptId?: number) => {
    const row = await db('products').where({ slug }).first('id');
    return Boolean(row && row.id !== exceptId);
  },
};
