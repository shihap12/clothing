import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../src/db/knex.js';
import { seedFixtures, type Fixtures } from '../helpers/fixtures.js';
import { bearer, http, roleTokens, tokenFor } from '../helpers/http.js';

describe('admin: categories, staff, customers, settings, stats, usage', () => {
  let f: Fixtures;
  let t: Awaited<ReturnType<typeof roleTokens>>;
  beforeEach(async () => {
    f = await seedFixtures();
    t = await roleTokens();
  });

  it('CRUD categories with slug uniqueness', async () => {
    const c = await http().post('/api/admin/categories').set(bearer(t.staff)).send({ name_ar: 'فساتين', slug: 'dresses' });
    expect(c.status).toBe(201);
    expect((await http().post('/api/admin/categories').set(bearer(t.staff)).send({ name_ar: 'أخرى', slug: 'dresses' })).status).toBe(409);
    expect((await http().put(`/api/admin/categories/${c.body.item.id}`).set(bearer(t.staff)).send({ name_ar: 'فساتين', parent_id: c.body.item.id })).status).toBe(409);
    expect((await http().put(`/api/admin/categories/${c.body.item.id}`).set(bearer(t.staff)).send({ name_ar: 'فساتين سهرة', is_active: false })).body.item).toMatchObject({ nameAr: 'فساتين سهرة', isActive: false });
    expect((await http().get('/api/categories')).body.items).toHaveLength(1);
    expect((await http().delete(`/api/admin/categories/${c.body.item.id}`).set(bearer(t.staff))).status).toBe(204);
  });

  it('owner manages staff; new staff must change password; disabled staff cannot log in', async () => {
    const created = await http().post('/api/admin/staff').set(bearer(t.owner)).send({ name: 'موظف', email: 'new.staff@test.local', password: 'Temp12345' });
    expect(created.status).toBe(201);
    const login = await http().post('/api/auth/login').send({ email: 'new.staff@test.local', password: 'Temp12345' });
    expect(login.body.user).toMatchObject({ role: 'staff', mustChangePassword: true });
    await http().put(`/api/admin/staff/${created.body.item.id}`).set(bearer(t.owner)).send({ name: 'موظف', is_active: false });
    expect((await http().post('/api/auth/login').send({ email: 'new.staff@test.local', password: 'Temp12345' })).status).toBe(401);
    expect((await http().delete(`/api/admin/staff/${f.ownerId}`).set(bearer(t.owner))).status).toBe(400);
    expect((await http().delete(`/api/admin/staff/${created.body.item.id}`).set(bearer(t.owner))).status).toBe(204);
    expect((await http().get('/api/admin/staff').set(bearer(t.owner))).body.items.map((s: { role: string }) => s.role).sort()).toEqual(['owner', 'staff']);
  });

  it('lists customers with order counts (read-only for staff)', async () => {
    await http().post('/api/orders').set(bearer(t.customer)).send({ customer_name: 'x y', customer_phone: '0591234567', city: 'غزة', address: 'شارع 1', items: [{ variantId: f.variantM, qty: 1 }] });
    const list = await http().get('/api/admin/customers?search=customer').set(bearer(t.staff));
    expect(list.body.items[0]).toMatchObject({ email: 'customer@test.local', orders_count: 1 });
    expect(list.body.items[0]).not.toHaveProperty('password_hash');
    const detail = await http().get(`/api/admin/customers/${f.customerId}`).set(bearer(t.staff));
    expect(detail.body.orders).toHaveLength(1);
    expect((await http().get(`/api/admin/customers/${f.staffId}`).set(bearer(t.staff))).status).toBe(404);
  });

  it('settings: owner updates, staff reads; strict validation', async () => {
    expect((await http().get('/api/admin/settings').set(bearer(t.staff))).body.settings.image_tryon_daily_budget_usd).toBe(10);
    const upd = await http().put('/api/admin/settings').set(bearer(t.owner)).send({ image_tryon_daily_budget_usd: 10, shipping_fee: 15, accent_color: '#112233' });
    expect(upd.body.settings).toMatchObject({ image_tryon_daily_budget_usd: 10, shipping_fee: 15, accent_color: '#112233' });
    expect((await http().get('/api/settings')).body.settings.shipping_fee).toBe(15);
    expect((await http().put('/api/admin/settings').set(bearer(t.owner)).send({ unknown_key: 1 })).status).toBe(400);
    expect((await http().put('/api/admin/settings').set(bearer(t.owner)).send({ live_model: 'gpt' })).status).toBe(400);
    expect((await http().put('/api/admin/settings').set(bearer(t.owner)).send({ size_fit_scales: { M: 5 } })).status).toBe(400);
  });

  it('dashboard stats and image try-on usage report', async () => {
    const hash = 'a'.repeat(64);
    await db('image_tryon_usage').insert([
      { provider: 'openai', model: 'gpt-image-2.6-sunburst', product_id: f.productId, garment_asset_id: f.approvedGarmentId, status: 'success', visitor_hash: hash, ip_hash: hash, reserved_cost_usd: 0.5, cost_usd: 0.16, duration_ms: 8000 },
      { provider: 'openai', model: 'gpt-image-2.6-sunburst', product_id: f.productId, garment_asset_id: f.approvedGarmentId, status: 'failed', visitor_hash: hash, ip_hash: hash, reserved_cost_usd: 0.5, cost_usd: 0 },
    ]);
    const stats = (await http().get('/api/admin/stats').set(bearer(t.staff))).body.stats;
    expect(stats.ai.today).toEqual({ success: 1, failed: 1, cost: 0.16 });
    expect(stats.lowStock.map((v: { id: number }) => v.id)).toContain(f.variantL);
    expect(stats.pendingGarments.map((g: { id: number }) => g.id)).toContain(f.pendingGarmentId);
    const usage = (await http().get('/api/admin/tryon/usage').set(bearer(t.owner))).body;
    expect(usage.totals).toMatchObject({ success: 1, failed: 1, cost: 0.16, requests: 2 });
    expect(usage.perProduct[0]).toMatchObject({ product_id: f.productId, success: 1, failed: 1 });
    expect(usage.perDay).toHaveLength(1);
  });

  it('staff can still log in with seeded credentials', async () => {
    expect(await tokenFor('staff@test.local')).toBeTruthy();
  });
});
