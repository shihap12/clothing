import request from 'supertest';
import { createApp } from '../../src/app.js';
import { PASSWORD } from './fixtures.js';

export const app = createApp();
export const http = () => request(app);

/** Logs in and returns a bearer token. */
export async function tokenFor(email: string, password = PASSWORD): Promise<string> {
  const res = await http().post('/api/auth/login').send({ email, password });
  if (res.status !== 200) throw new Error(`login failed for ${email}: ${res.status} ${JSON.stringify(res.body)}`);
  return res.body.accessToken as string;
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

export async function roleTokens() {
  const [owner, staff, customer] = await Promise.all([
    tokenFor('owner@test.local'),
    tokenFor('staff@test.local'),
    tokenFor('customer@test.local'),
  ]);
  return { owner, staff, customer };
}
