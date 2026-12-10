import type { Knex } from 'knex';
import { db } from '../../db/knex.js';
import type { Role, UserRow } from './auth.types.js';

export const usersRepo = {
  findByEmail: (email: string) => db<UserRow>('users').where({ email }).first(),
  findById: (id: number, trx: Knex = db) => trx<UserRow>('users').where({ id }).first(),
  async create(data: { name: string; email: string; phone?: string | null; password_hash: string; role?: Role; must_change_password?: boolean }) {
    const [id] = await db('users').insert(data);
    return id as number;
  },
  update: (id: number, data: Partial<Omit<UserRow, 'id'>>) =>
    db('users').where({ id }).update({ ...data, updated_at: db.fn.now() }),
  touchLogin: (id: number) => db('users').where({ id }).update({ last_login_at: db.fn.now() }),
};
