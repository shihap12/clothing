import { beforeAll, describe, expect, it } from 'vitest';
import { seedFixtures, type Fixtures } from '../helpers/fixtures.js';
import { http } from '../helpers/http.js';

describe('public catalog', () => {
  let f: Fixtures;
  beforeAll(async () => {
    f = await seedFixtures();
  });

  it('lists active categories', async () => {
    const res = await http().get('/api/categories');
    expect(res.body.items).toEqual([expect.objectContaining({ slug: 'tops', nameAr: 'قمصان' })]);
  });

  it('lists only published products with pagination', async () => {
    const res = await http().get('/api/products');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.items[0]).toMatchObject({ slug: 'test-tee', hasTryOn: true, basePrice: 50 });
    expect(res.body).toMatchObject({ page: 1, pageSize: 24 });
  });

  it.each([
    ['category=tops', 1],
    ['category=none', 0],
    ['size=M', 1],
    ['size=XXL', 0],
    ['color=%23284682', 1],
    ['color=%23000000', 0],
    ['minPrice=40&maxPrice=60', 1],
    ['minPrice=60', 0],
    ['hasTryOn=true', 1],
    ['hasTryOn=false', 0],
    ['search=%D8%AA%D9%8A%D8%B4%D9%8A%D8%B1%D8%AA', 1],
    ['search=zzz', 0],
    ['featured=true', 1],
  ])('filters %s', async (q, count) => {
    expect((await http().get(`/api/products?${q}`)).body.total).toBe(count);
  });

  it('validates query parameters', async () => {
    expect((await http().get('/api/products?sort=evil')).status).toBe(400);
    expect((await http().get('/api/products?pageSize=1000')).status).toBe(400);
    expect((await http().get('/api/products?color=red')).status).toBe(400);
  });

  it('returns product detail with per-color try-on availability', async () => {
    const res = await http().get('/api/products/test-tee');
    const p = res.body.product;
    expect(p.variants).toHaveLength(3);
    expect(p.colors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ colorHex: '#284682', hasTryOn: true }),
        expect.objectContaining({ colorHex: '#b42832', hasTryOn: false }),
      ]),
    );
  });

  it('hides unpublished products', async () => {
    expect((await http().get('/api/products/draft')).status).toBe(404);
    expect((await http().get('/api/products/draft/tryon-assets')).status).toBe(404);
  });

  it('returns only approved try-on assets', async () => {
    const all = await http().get('/api/products/test-tee/tryon-assets');
    expect(all.body.items).toHaveLength(1);
    expect(all.body.items[0]).toMatchObject({ id: f.approvedGarmentId, garmentType: 'top', colorHex: '#284682' });
    expect(all.body.items[0].normalizedUrl).toBeTruthy();
    expect(all.body.items[0]).toHaveProperty('originalUrl');
    const red = await http().get('/api/products/test-tee/tryon-assets?color=%23b42832');
    expect(red.body.items).toHaveLength(0);
  });

  it('exposes only public settings', async () => {
    const res = await http().get('/api/settings');
    expect(res.body.settings.store_name).toBeTruthy();
    expect(res.body.settings).not.toHaveProperty('live_daily_budget_usd');
    expect(res.body.settings).not.toHaveProperty('live_max_session_seconds');
  });
});
