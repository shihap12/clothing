import { db } from '../../db/knex.js';

export interface CategoryRow {
  id: number;
  name_ar: string;
  slug: string;
  parent_id: number | null;
  sort_order: number;
  is_active: number;
}

export const categoriesRepo = {
  list: (onlyActive: boolean) => {
    const q = db<CategoryRow>('categories').orderBy([{ column: 'sort_order' }, { column: 'id' }]);
    return onlyActive ? q.where('is_active', true) : q;
  },
  find: (id: number) => db<CategoryRow>('categories').where({ id }).first(),
  findBySlug: (slug: string) => db<CategoryRow>('categories').where({ slug }).first(),
  async create(data: Partial<CategoryRow>) {
    const [id] = await db('categories').insert(data);
    return id as number;
  },
  update: (id: number, data: Partial<CategoryRow>) => db('categories').where({ id }).update({ ...data, updated_at: db.fn.now() }),
  remove: (id: number) => db('categories').where({ id }).delete(),
};
