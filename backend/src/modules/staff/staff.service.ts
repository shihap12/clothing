import { AppError, conflict, notFound } from '../../core/errors.js';
import { db } from '../../db/knex.js';
import { hashPassword } from '../auth/auth.service.js';
import { refreshTokensRepo } from '../auth/tokens.repository.js';
import { usersRepo } from '../auth/users.repository.js';
import type { CreateStaff, UpdateStaff } from './staff.schemas.js';

const columns = ['id', 'name', 'email', 'phone', 'role', 'is_active', 'last_login_at', 'created_at'];
const toDto = (u: Record<string, unknown>) => ({ ...u, id: Number(u.id), is_active: Boolean(u.is_active) });

async function mustBeStaff(id: number) {
  const u = await usersRepo.findById(id);
  if (!u || u.role !== 'staff') throw notFound('الموظف غير موجود');
  return u;
}

export const staffService = {
  async list() {
    return (await db('users').whereIn('role', ['owner', 'staff']).select(columns).orderBy('id')).map(toDto);
  },
  async create(body: CreateStaff) {
    if (await usersRepo.findByEmail(body.email)) throw conflict('البريد الإلكتروني مسجّل مسبقاً');
    const id = await usersRepo.create({
      name: body.name,
      email: body.email,
      phone: body.phone ?? null,
      password_hash: await hashPassword(body.password),
      role: 'staff',
      must_change_password: true,
    });
    return toDto(await db('users').where({ id }).first(columns));
  },
  async update(id: number, body: UpdateStaff) {
    await mustBeStaff(id);
    await usersRepo.update(id, {
      name: body.name,
      phone: body.phone ?? null,
      is_active: body.is_active,
      ...(body.password ? { password_hash: await hashPassword(body.password), must_change_password: true } : {}),
    });
    if (!body.is_active || body.password) await refreshTokensRepo.revokeAllForUser(id);
    return toDto(await db('users').where({ id }).first(columns));
  },
  async remove(id: number, actorId: number) {
    if (id === actorId) throw new AppError(400, 'SELF', 'لا يمكنك حذف حسابك');
    await mustBeStaff(id);
    const hasOrders = await db('orders').where({ user_id: id }).first('id');
    if (hasOrders) {
      await usersRepo.update(id, { is_active: false });
    } else {
      await db('users').where({ id }).delete();
    }
    await refreshTokensRepo.revokeAllForUser(id).catch(() => undefined);
  },
};
