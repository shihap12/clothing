import { beforeAll, describe, expect, it } from 'vitest';
import { db } from '../../src/db/knex.js';
import { seedFixtures } from '../helpers/fixtures.js';
import { bearer, http, roleTokens } from '../helpers/http.js';

describe('security checks', () => {
  let t: Awaited<ReturnType<typeof roleTokens>>;
  beforeAll(async () => {
    await seedFixtures();
    t = await roleTokens();
  });

  it('sets security headers (helmet) and hides x-powered-by', async () => {
    const res = await http().get('/api/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['content-security-policy']).toBeTruthy();
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('CORS only allows the configured origin', async () => {
    const ok = await http().get('/api/health').set('Origin', 'http://localhost:5173');
    expect(ok.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    const evil = await http().get('/api/health').set('Origin', 'https://evil.example');
    expect(evil.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('SQL injection attempts are treated as data', async () => {
    for (const q of ["' OR 1=1 --", "%' UNION SELECT password_hash FROM users --", '\\%_']) {
      const res = await http().get('/api/products').query({ search: q });
      expect(res.status).toBe(200);
      expect(res.body.total).toBe(0);
    }
    const admin = await http().get('/api/admin/orders').query({ search: "1' OR '1'='1" }).set(bearer(t.staff));
    expect(admin.body.total).toBe(0);
    expect(await db('users').count({ n: 'id' }).first()).toMatchObject({ n: 4 });
  });

  it('stores XSS payloads as plain text (output encoding is done by React)', async () => {
    const payload = '<img src=x onerror=alert(1)>';
    const res = await http().post('/api/admin/products').set(bearer(t.staff)).send({ name_ar: payload, base_price: 1, garment_type: 'top' });
    expect(res.body.product.nameAr).toBe(payload);
    expect(res.headers['content-type']).toMatch(/application\/json/);
  });

  it('serves uploads safely and blocks path traversal', async () => {
    expect((await http().get('/uploads/../.env')).status).toBe(404);
    expect((await http().get('/uploads/%2e%2e/%2e%2e/package.json')).status).toBe(404);
    const img = await http().get('/uploads/garments/1/original-test.png');
    expect(img.status).toBe(200);
    expect(img.headers['x-content-type-options']).toBe('nosniff');
    expect(img.headers['content-security-policy']).toContain('sandbox');
  });

  it('returns JSON errors for unknown routes and malformed JSON without stack traces', async () => {
    const nf = await http().get('/api/nope');
    expect(nf.status).toBe(404);
    expect(nf.body.error.code).toBe('NOT_FOUND');
    const bad = await http().post('/api/auth/login').set('Content-Type', 'application/json').send('{"email":');
    expect(bad.status).toBe(400);
    expect(JSON.stringify(bad.body)).not.toMatch(/at .*\.ts/);
  });

  it('rejects oversized JSON bodies', async () => {
    const res = await http().post('/api/auth/login').send({ email: 'a@b.c', password: 'x'.repeat(300_000) });
    expect(res.status).toBe(413);
  });

  it('never returns password hashes', async () => {
    const me = await http().get('/api/auth/me').set(bearer(t.customer));
    expect(JSON.stringify(me.body)).not.toMatch(/password|\$2[aby]\$/);
    const staff = await http().get('/api/admin/staff').set(bearer(t.owner));
    expect(JSON.stringify(staff.body)).not.toMatch(/password_hash|\$2[aby]\$/);
  });
});
