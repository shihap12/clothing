import { beforeEach, describe, expect, it } from 'vitest';
import { mailer } from '../../src/adapters/mail/index.js';
import type { ConsoleMail } from '../../src/adapters/mail/ConsoleMail.js';
import { db } from '../../src/db/knex.js';
import { PASSWORD, seedFixtures } from '../helpers/fixtures.js';
import { bearer, http, tokenFor } from '../helpers/http.js';

const cookieValue = (setCookie: string[] | undefined, name: string) =>
  setCookie?.find((c) => c.startsWith(`${name}=`))?.split(';')[0].split('=')[1] ?? '';

describe('auth', () => {
  beforeEach(async () => {
    await seedFixtures();
  });

  it('registers a customer and returns a session', async () => {
    const res = await http().post('/api/auth/register').send({ name: 'سارة', email: 'New@Example.com', password: 'abcdefgh1' });
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ email: 'new@example.com', role: 'customer' });
    expect(res.body.accessToken).toBeTruthy();
    expect(String(res.headers['set-cookie'])).toMatch(/refresh_token=.*HttpOnly/);
    const row = await db('users').where({ email: 'new@example.com' }).first();
    expect(row.password_hash).not.toContain('abcdefgh1');
  });

  it('rejects duplicate email and invalid input', async () => {
    expect((await http().post('/api/auth/register').send({ name: 'x1', email: 'customer@test.local', password: 'abcdefgh1' })).status).toBe(409);
    const bad = await http().post('/api/auth/register').send({ name: 'x', email: 'nope', password: '1' });
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe('BAD_REQUEST');
    expect(bad.body.error.details.length).toBeGreaterThan(0);
  });

  it('logs in, returns /me, and rejects wrong passwords', async () => {
    const token = await tokenFor('customer@test.local');
    const me = await http().get('/api/auth/me').set(bearer(token));
    expect(me.body.user.email).toBe('customer@test.local');
    expect((await http().post('/api/auth/login').send({ email: 'customer@test.local', password: 'wrong-pass' })).status).toBe(401);
    expect((await http().get('/api/auth/me')).status).toBe(401);
  });

  it('temporarily locks an account after repeated failures', async () => {
    for (let i = 0; i < 5; i++) await http().post('/api/auth/login').send({ email: 'customer@test.local', password: 'bad' });
    const res = await http().post('/api/auth/login').send({ email: 'customer@test.local', password: PASSWORD });
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe('LOCKED');
  });

  it('rejects forged / tampered tokens', async () => {
    const none = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ sub: '1', role: 'owner' })).toString('base64url');
    expect((await http().get('/api/admin/stats').set(bearer(`${none}.${payload}.`))).status).toBe(401);
    const token = await tokenFor('customer@test.local');
    const [h, , s] = token.split('.');
    expect((await http().get('/api/admin/stats').set(bearer(`${h}.${payload}.${s}`))).status).toBe(401);
  });

  it('refresh requires the CSRF header and rotates the refresh token', async () => {
    const login = await http().post('/api/auth/login').send({ email: 'customer@test.local', password: PASSWORD });
    const cookies = login.headers['set-cookie'] as unknown as string[];
    const refresh = cookieValue(cookies, 'refresh_token');
    const csrf = cookieValue(cookies, 'csrf_token');
    const cookieHeader = `refresh_token=${refresh}; csrf_token=${csrf}`;

    expect((await http().post('/api/auth/refresh').set('Cookie', cookieHeader)).status).toBe(403);
    const ok = await http().post('/api/auth/refresh').set('Cookie', cookieHeader).set('X-CSRF-Token', csrf);
    expect(ok.status).toBe(200);
    expect(ok.body.accessToken).toBeTruthy();
    // The old refresh token is revoked after rotation.
    const reuse = await http().post('/api/auth/refresh').set('Cookie', cookieHeader).set('X-CSRF-Token', csrf);
    expect(reuse.status).toBe(401);
  });

  it('logout revokes the refresh token', async () => {
    const login = await http().post('/api/auth/login').send({ email: 'customer@test.local', password: PASSWORD });
    const cookies = login.headers['set-cookie'] as unknown as string[];
    const cookieHeader = `refresh_token=${cookieValue(cookies, 'refresh_token')}; csrf_token=x`;
    expect((await http().post('/api/auth/logout').set('Cookie', cookieHeader).set('X-CSRF-Token', 'x')).status).toBe(204);
    expect((await http().post('/api/auth/refresh').set('Cookie', cookieHeader).set('X-CSRF-Token', 'x')).status).toBe(401);
  });

  it('password reset flow works and does not reveal unknown emails', async () => {
    const outbox = (mailer as ConsoleMail).sent;
    outbox.length = 0;
    expect((await http().post('/api/auth/forgot-password').send({ email: 'unknown@test.local' })).status).toBe(200);
    expect(outbox).toHaveLength(0);
    await http().post('/api/auth/forgot-password').send({ email: 'customer@test.local' });
    const token = /token=([\w-]+)/.exec(outbox[0].text)![1];
    expect((await http().post('/api/auth/reset-password').send({ token: 'x'.repeat(30), password: 'newpass123' })).status).toBe(400);
    expect((await http().post('/api/auth/reset-password').send({ token, password: 'newpass123' })).status).toBe(200);
    expect(await tokenFor('customer@test.local', 'newpass123')).toBeTruthy();
    expect((await http().post('/api/auth/reset-password').send({ token, password: 'again12345' })).status).toBe(400);
  });

  it('changes password and updates profile', async () => {
    const token = await tokenFor('customer@test.local');
    expect((await http().post('/api/auth/change-password').set(bearer(token)).send({ currentPassword: 'wrong', newPassword: 'newpass123' })).status).toBe(400);
    expect((await http().post('/api/auth/change-password').set(bearer(token)).send({ currentPassword: PASSWORD, newPassword: 'newpass123' })).status).toBe(200);
    const profile = await http().put('/api/auth/me').set(bearer(token)).send({ name: 'اسم جديد', phone: '0590000000' });
    expect(profile.body.user).toMatchObject({ name: 'اسم جديد', phone: '0590000000' });
  });
});
