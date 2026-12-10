import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../src/db/knex.js';
import { seedFixtures, type Fixtures } from '../helpers/fixtures.js';
import { bearer, http, roleTokens } from '../helpers/http.js';

const shipping = { customer_name: 'سارة', customer_phone: '0591234567', city: 'رام الله', address: 'شارع الإرسال 12', payment_method: 'cod' };
const stock = async (id: number) => (await db('product_variants').where({ id }).first('stock_qty')).stock_qty as number;

describe('orders', () => {
  let f: Fixtures;
  let t: Awaited<ReturnType<typeof roleTokens>>;
  beforeEach(async () => {
    f = await seedFixtures();
    t = await roleTokens();
  });

  it('requires an account to order', async () => {
    expect((await http().post('/api/orders').send({ ...shipping, items: [{ variantId: f.variantM, qty: 1 }] })).status).toBe(401);
  });

  it('creates an order with server-side prices, shipping and stock decrement', async () => {
    await http().put('/api/cart/items').set(bearer(t.customer)).send({ variantId: f.variantM, qty: 1 });
    const res = await http()
      .post('/api/orders')
      .set(bearer(t.customer))
      .send({ ...shipping, items: [{ variantId: f.variantM, qty: 2, price: 0.01 }, { variantId: f.variantL, qty: 1 }] });
    expect(res.status).toBe(201);
    const o = res.body.order;
    expect(o.orderNumber).toMatch(/^ORD-\d{4}-\d{6}$/);
    expect(o.subtotal).toBe(160); // 2*50 + 60 (price override), client price ignored
    expect(o.shippingFee).toBe(20);
    expect(o.total).toBe(180);
    expect(o.items).toHaveLength(2);
    expect(o.history[0].status).toBe('pending');
    expect(await stock(f.variantM)).toBe(3);
    expect(await stock(f.variantL)).toBe(0);
    expect((await http().get('/api/cart').set(bearer(t.customer))).body.cart.items).toHaveLength(0);
  });

  it('applies free shipping above the threshold', async () => {
    await db('product_variants').where({ id: f.variantM }).update({ stock_qty: 10 });
    const res = await http().post('/api/orders').set(bearer(t.customer)).send({ ...shipping, items: [{ variantId: f.variantM, qty: 6 }] });
    expect(res.body.order.shippingFee).toBe(0);
  });

  it('rejects out-of-stock, unpublished and invalid orders without changing stock', async () => {
    const oos = await http().post('/api/orders').set(bearer(t.customer)).send({ ...shipping, items: [{ variantId: f.variantM, qty: 1 }, { variantId: f.variantL, qty: 2 }] });
    expect(oos.status).toBe(409);
    expect(oos.body.error.details).toEqual([{ variantId: f.variantL, reason: 'out_of_stock' }]);
    expect(await stock(f.variantM)).toBe(5);
    await db('products').where({ id: f.productId }).update({ is_published: false });
    expect((await http().post('/api/orders').set(bearer(t.customer)).send({ ...shipping, items: [{ variantId: f.variantM, qty: 1 }] })).status).toBe(409);
    expect((await http().post('/api/orders').set(bearer(t.customer)).send({ ...shipping, items: [] })).status).toBe(400);
    expect((await http().post('/api/orders').set(bearer(t.customer)).send({ ...shipping, customer_phone: 'abc', items: [{ variantId: f.variantM, qty: 1 }] })).status).toBe(400);
    expect((await http().post('/api/orders').set(bearer(t.customer)).send({ ...shipping, payment_method: 'online', items: [{ variantId: f.variantM, qty: 1 }] })).status).toBe(400);
  });

  it('never oversells under concurrent checkouts of the last item', async () => {
    const other = (await http().post('/api/auth/login').send({ email: 'other@test.local', password: 'Password123!' })).body.accessToken;
    const body = { ...shipping, items: [{ variantId: f.variantL, qty: 1 }] };
    const results = await Promise.all([
      http().post('/api/orders').set(bearer(t.customer)).send(body),
      http().post('/api/orders').set(bearer(other)).send(body),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(await stock(f.variantL)).toBe(0);
  });

  it('lets customers see only their own orders', async () => {
    const created = await http().post('/api/orders').set(bearer(t.customer)).send({ ...shipping, items: [{ variantId: f.variantM, qty: 1 }] });
    const id = created.body.order.id;
    expect((await http().get('/api/orders/mine').set(bearer(t.customer))).body.items).toHaveLength(1);
    expect((await http().get(`/api/orders/${id}`).set(bearer(t.customer))).status).toBe(200);
    const other = (await http().post('/api/auth/login').send({ email: 'other@test.local', password: 'Password123!' })).body.accessToken;
    expect((await http().get(`/api/orders/${id}`).set(bearer(other))).status).toBe(403);
    expect((await http().get(`/api/orders/${id}`).set(bearer(t.staff))).status).toBe(200);
  });

  it('follows the status workflow; cancelling restores stock', async () => {
    const id = (await http().post('/api/orders').set(bearer(t.customer)).send({ ...shipping, items: [{ variantId: f.variantM, qty: 2 }] })).body.order.id;
    expect(await stock(f.variantM)).toBe(3);
    expect((await http().put(`/api/admin/orders/${id}/status`).set(bearer(t.staff)).send({ status: 'delivered' })).status).toBe(409);
    const confirmed = await http().put(`/api/admin/orders/${id}/status`).set(bearer(t.staff)).send({ status: 'confirmed', note: 'تم التأكيد هاتفياً' });
    expect(confirmed.body.order.status).toBe('confirmed');
    const cancelled = await http().put(`/api/admin/orders/${id}/status`).set(bearer(t.owner)).send({ status: 'cancelled' });
    expect(cancelled.body.order.status).toBe('cancelled');
    expect(cancelled.body.order.history.map((h: { status: string }) => h.status)).toEqual(['pending', 'confirmed', 'cancelled']);
    expect(await stock(f.variantM)).toBe(5);
    expect((await http().put(`/api/admin/orders/${id}/status`).set(bearer(t.owner)).send({ status: 'confirmed' })).status).toBe(409);
  });

  it('marks orders paid and filters the admin list', async () => {
    const id = (await http().post('/api/orders').set(bearer(t.customer)).send({ ...shipping, items: [{ variantId: f.variantM, qty: 1 }] })).body.order.id;
    const paid = await http().put(`/api/admin/orders/${id}/paid`).set(bearer(t.staff)).send({ paid: true });
    expect(paid.body.order.paymentStatus).toBe('paid');
    expect((await http().get('/api/admin/orders?status=pending').set(bearer(t.staff))).body.total).toBe(1);
    expect((await http().get('/api/admin/orders?status=shipped').set(bearer(t.staff))).body.total).toBe(0);
    expect((await http().get('/api/admin/orders?search=0591234').set(bearer(t.staff))).body.total).toBe(1);
    const audit = await db('audit_log').where({ action: 'order.paid', entity_id: id }).first();
    expect(audit).toBeTruthy();
  });
});
