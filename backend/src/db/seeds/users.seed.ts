import type { Knex } from 'knex';
import { env } from '../../config/env.js';
import { hashPassword } from '../../modules/auth/auth.service.js';

export const DEMO_PASSWORDS = { staff: 'Staff12345!', customer: 'Customer123!' };

export async function seedUsers(knex: Knex) {
  const [ownerId] = await knex('users').insert({
    name: 'مالك المتجر',
    email: env.SEED_OWNER_EMAIL.toLowerCase(),
    password_hash: await hashPassword(env.SEED_OWNER_PASSWORD),
    role: 'owner',
    must_change_password: true,
  });
  await knex('users').insert({
    name: 'موظف المتجر',
    email: 'staff@store.local',
    password_hash: await hashPassword(DEMO_PASSWORDS.staff),
    role: 'staff',
  });
  const customerHash = await hashPassword(DEMO_PASSWORDS.customer);
  const customers = [
    { name: 'سارة أحمد', email: 'sara@example.com', phone: '0591111111' },
    { name: 'محمد خالد', email: 'mohammad@example.com', phone: '0592222222' },
    { name: 'ليلى حسن', email: 'layla@example.com', phone: '0593333333' },
  ];
  const customerIds: number[] = [];
  for (const c of customers) {
    const [id] = await knex('users').insert({ ...c, password_hash: customerHash, role: 'customer' });
    customerIds.push(id);
  }
  return { ownerId: ownerId as number, customerIds };
}
