import { beforeAll, describe, expect, it } from 'vitest';
import { seedFixtures, type Fixtures } from '../helpers/fixtures.js';
import { bearer, http, roleTokens } from '../helpers/http.js';

type Who = 'anon' | 'customer' | 'staff' | 'owner';
type Expect = Record<Who, 'deny' | 'allow'>;

const STAFF_AND_OWNER: Expect = { anon: 'deny', customer: 'deny', staff: 'allow', owner: 'allow' };
const OWNER_ONLY: Expect = { anon: 'deny', customer: 'deny', staff: 'deny', owner: 'allow' };

/**
 * Role matrix for every admin route. "allow" means the request passed
 * authentication + authorization (any status other than 401/403).
 */
const routes = (f: Fixtures): [string, string, Expect, unknown?][] => [
  ['get', '/api/admin/stats', STAFF_AND_OWNER],
  ['get', '/api/admin/products', STAFF_AND_OWNER],
  ['post', '/api/admin/products', STAFF_AND_OWNER, { name_ar: 'x', base_price: 1, garment_type: 'top' }],
  ['get', `/api/admin/products/${f.productId}`, STAFF_AND_OWNER],
  ['put', `/api/admin/products/${f.draftProductId}`, STAFF_AND_OWNER, { name_ar: 'y', base_price: 2, garment_type: 'top' }],
  ['post', `/api/admin/products/${f.draftProductId}/publish`, STAFF_AND_OWNER, { is_published: false }],
  ['post', `/api/admin/products/${f.productId}/variants`, STAFF_AND_OWNER, {}],
  ['put', `/api/admin/products/${f.productId}/variants/${f.variantM}`, STAFF_AND_OWNER, {}],
  ['delete', `/api/admin/products/${f.productId}/variants/999999`, STAFF_AND_OWNER],
  ['post', `/api/admin/products/${f.productId}/images`, STAFF_AND_OWNER],
  ['put', `/api/admin/products/${f.productId}/images/order`, STAFF_AND_OWNER, { order: [] }],
  ['delete', `/api/admin/products/${f.productId}/images/999999`, STAFF_AND_OWNER],
  ['post', `/api/admin/products/${f.productId}/garments`, STAFF_AND_OWNER],
  ['get', `/api/admin/garments/${f.approvedGarmentId}`, STAFF_AND_OWNER],
  ['post', `/api/admin/garments/999999/approve`, STAFF_AND_OWNER],
  ['post', `/api/admin/garments/999999/unapprove`, STAFF_AND_OWNER],
  ['delete', `/api/admin/garments/999999`, STAFF_AND_OWNER],
  ['get', '/api/admin/categories', STAFF_AND_OWNER],
  ['post', '/api/admin/categories', STAFF_AND_OWNER, {}],
  ['put', '/api/admin/categories/999999', STAFF_AND_OWNER, { name_ar: 'z' }],
  ['delete', '/api/admin/categories/999999', STAFF_AND_OWNER],
  ['get', '/api/admin/orders', STAFF_AND_OWNER],
  ['get', '/api/admin/orders/999999', STAFF_AND_OWNER],
  ['put', '/api/admin/orders/999999/status', STAFF_AND_OWNER, { status: 'confirmed' }],
  ['put', '/api/admin/orders/999999/paid', STAFF_AND_OWNER, { paid: true }],
  ['get', '/api/admin/customers', STAFF_AND_OWNER],
  ['get', `/api/admin/customers/${f.customerId}`, STAFF_AND_OWNER],
  ['get', '/api/admin/tryon/usage', STAFF_AND_OWNER],
  ['get', '/api/admin/settings', STAFF_AND_OWNER],
  ['put', '/api/admin/settings', OWNER_ONLY, { store_name: 'متجر' }],
  ['get', '/api/admin/staff', OWNER_ONLY],
  ['post', '/api/admin/staff', OWNER_ONLY, {}],
  ['put', `/api/admin/staff/${f.staffId}`, OWNER_ONLY, {}],
  ['delete', '/api/admin/staff/999999', OWNER_ONLY],
];

describe('RBAC matrix for admin routes', () => {
  let f: Fixtures;
  let tokens: Record<Exclude<Who, 'anon'>, string>;
  beforeAll(async () => {
    f = await seedFixtures();
    tokens = await roleTokens();
  });

  it('enforces the owner / staff / customer / anonymous matrix on every admin route', async () => {
    const failures: string[] = [];
    for (const [method, url, expectation, body] of routes(f)) {
      for (const who of ['anon', 'customer', 'staff', 'owner'] as Who[]) {
        let req = (http() as unknown as Record<string, (u: string) => import('supertest').Test>)[method](url);
        if (who !== 'anon') req = req.set(bearer(tokens[who]));
        const res = body === undefined ? await req : await req.send(body as object);
        const denied = res.status === 401 || res.status === 403;
        const expectedDenied = expectation[who] === 'deny';
        if (denied !== expectedDenied) failures.push(`${method.toUpperCase()} ${url} as ${who}: ${res.status}`);
        if (who === 'anon' && expectedDenied && res.status !== 401) failures.push(`${url} anon should be 401, got ${res.status}`);
      }
    }
    expect(failures).toEqual([]);
  });
});
