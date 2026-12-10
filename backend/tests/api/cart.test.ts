import { beforeEach, describe, expect, it } from 'vitest';
import { seedFixtures, type Fixtures } from '../helpers/fixtures.js';
import { bearer, http, tokenFor } from '../helpers/http.js';

describe('cart', () => {
  let f: Fixtures;
  let token: string;
  beforeEach(async () => {
    f = await seedFixtures();
    token = await tokenFor('customer@test.local');
  });

  it('prices a guest cart without authentication', async () => {
    const res = await http().post('/api/cart/quote').send({ items: [{ variantId: f.variantM, qty: 2 }, { variantId: f.variantL, qty: 1 }, { variantId: 99999, qty: 1 }] });
    expect(res.status).toBe(200);
    expect(res.body.cart.items).toHaveLength(2);
    expect(res.body.cart.subtotal).toBe(50 * 2 + 60);
  });

  it('requires auth for the server cart', async () => {
    expect((await http().get('/api/cart')).status).toBe(401);
  });

  it('sets, updates and removes items with stock checks', async () => {
    const set = await http().put('/api/cart/items').set(bearer(token)).send({ variantId: f.variantM, qty: 2 });
    expect(set.body.cart.items[0]).toMatchObject({ variantId: f.variantM, qty: 2, unitPrice: 50 });
    expect((await http().put('/api/cart/items').set(bearer(token)).send({ variantId: f.variantL, qty: 5 })).status).toBe(409);
    const id = set.body.cart.items[0].id;
    const removed = await http().delete(`/api/cart/items/${id}`).set(bearer(token));
    expect(removed.body.cart.items).toHaveLength(0);
    expect((await http().put('/api/cart/items').set(bearer(token)).send({ variantId: f.variantM, qty: -1 })).status).toBe(400);
  });

  it('merges a guest cart on login, capped by stock', async () => {
    await http().put('/api/cart/items').set(bearer(token)).send({ variantId: f.variantM, qty: 4 });
    const merged = await http().post('/api/cart/merge').set(bearer(token)).send({ items: [{ variantId: f.variantM, qty: 3 }, { variantId: f.variantL, qty: 2 }] });
    const byId = Object.fromEntries(merged.body.cart.items.map((i: { variantId: number; qty: number }) => [i.variantId, i.qty]));
    expect(byId[f.variantM]).toBe(5); // stock 5
    expect(byId[f.variantL]).toBe(1); // stock 1
  });
});
