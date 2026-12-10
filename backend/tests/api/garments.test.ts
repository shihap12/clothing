import sharp from 'sharp';
import { beforeEach, describe, expect, it } from 'vitest';
import { storage } from '../../src/adapters/storage/index.js';
import { db } from '../../src/db/knex.js';
import { garmentsService } from '../../src/modules/garments/garments.service.js';
import { seedFixtures, type Fixtures } from '../helpers/fixtures.js';
import { bearer, http, roleTokens } from '../helpers/http.js';
import { png } from '../helpers/images.js';

describe('garment image onboarding', () => {
  let fixtures: Fixtures;
  let roles: Awaited<ReturnType<typeof roleTokens>>;

  beforeEach(async () => {
    fixtures = await seedFixtures();
    roles = await roleTokens();
  });

  const upload = (image: Buffer) =>
    http()
      .post(`/api/admin/products/${fixtures.productId}/garments`)
      .set(bearer(roles.staff))
      .field('color_hex', '#00aa00')
      .field('color_name_ar', 'أخضر')
      .attach('image', image, 'garment.png');

  it('requires both image dimensions to be at least 512 pixels', async () => {
    expect((await upload(await png(600, 500))).status).toBe(400);
    expect((await upload(await png(500, 600))).status).toBe(400);
  });

  it('stores original and normalized photos as a draft without processing jobs', async () => {
    const response = await upload(await png(3000, 1000));
    expect(response.status, JSON.stringify(response.body)).toBe(201);
    expect(response.body.garment).toMatchObject({ status: 'draft' });
    expect(response.body.garment.originalUrl).toContain('-original.png');
    expect(response.body.garment.normalizedUrl).toContain('-normalized.');
    const row = await db('garment_assets').where({ id: response.body.garment.id }).first();
    const normalized = await storage.get(row.normalized_path);
    const metadata = await sharp(normalized).metadata();
    expect(Math.max(metadata.width!, metadata.height!)).toBe(2048);
    expect(await db.schema.hasTable('garment_jobs')).toBe(false);
  });

  it('supports review states and removes both stored photos on deletion', async () => {
    const uploaded = await upload(await png());
    expect(uploaded.status, JSON.stringify(uploaded.body)).toBe(201);
    const { body } = uploaded;
    const id = body.garment.id;
    const stored = await db('garment_assets').where({ id }).first();
    expect((await http().post(`/api/admin/garments/${id}/approve`).set(bearer(roles.owner))).body.garment.status).toBe('approved');
    expect((await http().post(`/api/admin/garments/${id}/reject`).set(bearer(roles.staff))).body.garment.status).toBe('rejected');
    await garmentsService.remove(id);
    await expect(storage.get(stored.original_path)).rejects.toBeTruthy();
    await expect(storage.get(stored.normalized_path)).rejects.toBeTruthy();
  });

  it('returns the replaced upload to draft and exposes no processing controls', async () => {
    const first = await upload(await png());
    expect(first.status, JSON.stringify(first.body)).toBe(201);
    const second = await http()
      .post(`/api/admin/products/${fixtures.productId}/garments`)
      .set(bearer(roles.staff))
      .field('color_hex', '#00aa00')
      .attach('image', await png(1000, 1000), 'replacement.png');
    expect(second.status, JSON.stringify(second.body)).toBe(201);
    expect(second.body.garment).toMatchObject({ id: first.body.garment.id, status: 'draft' });
    expect((await http().post(`/api/admin/garments/${first.body.garment.id}/reprocess`).set(bearer(roles.staff))).status).toBe(404);
  });
});
