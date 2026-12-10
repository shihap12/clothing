import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { beforeEach, describe, expect, it } from 'vitest';
import { uploadRoot } from '../../src/adapters/storage/index.js';
import { db } from '../../src/db/knex.js';
import { seedFixtures, type Fixtures } from '../helpers/fixtures.js';
import { bearer, http, roleTokens } from '../helpers/http.js';
import { png } from '../helpers/images.js';

const product = { name_ar: 'قميص جديد', base_price: 99.5, garment_type: 'top', is_published: false };
const variant = { color_name_ar: 'أسود', color_hex: '#111111', size: 'M', sku: 'NEW-1', stock_qty: 4, is_active: true };

describe('admin products, variants and images', () => {
  let f: Fixtures;
  let t: Awaited<ReturnType<typeof roleTokens>>;
  beforeEach(async () => {
    f = await seedFixtures();
    t = await roleTokens();
  });

  it('creates, updates, publishes and deletes a product with audit logging', async () => {
    const created = await http().post('/api/admin/products').set(bearer(t.staff)).send(product);
    expect(created.status).toBe(201);
    const id = created.body.product.id;
    expect(created.body.product.slug).toBeTruthy();
    const updated = await http().put(`/api/admin/products/${id}`).set(bearer(t.staff)).send({ ...product, name_ar: 'قميص معدّل', compare_at_price: 120 });
    expect(updated.body.product).toMatchObject({ nameAr: 'قميص معدّل', compareAtPrice: 120 });
    expect((await http().post(`/api/admin/products/${id}/publish`).set(bearer(t.staff)).send({ is_published: true })).body.product.isPublished).toBe(true);
    expect((await http().get('/api/admin/products?status=published').set(bearer(t.staff))).body.total).toBe(2);
    expect((await http().delete(`/api/admin/products/${id}`).set(bearer(t.owner))).status).toBe(204);
    expect((await http().get(`/api/admin/products/${id}`).set(bearer(t.owner))).status).toBe(404);
    const actions = (await db('audit_log').where({ entity: 'product', entity_id: id })).map((r) => r.action);
    expect(actions).toEqual(expect.arrayContaining(['product.create', 'product.update', 'product.publish', 'product.delete']));
  });

  it('validates product input', async () => {
    expect((await http().post('/api/admin/products').set(bearer(t.staff)).send({ ...product, base_price: -1 })).status).toBe(400);
    expect((await http().post('/api/admin/products').set(bearer(t.staff)).send({ ...product, garment_type: 'hat' })).status).toBe(400);
  });

  it('manages variants with unique SKU and color/size', async () => {
    const add = await http().post(`/api/admin/products/${f.productId}/variants`).set(bearer(t.staff)).send(variant);
    expect(add.status).toBe(201);
    expect((await http().post(`/api/admin/products/${f.productId}/variants`).set(bearer(t.staff)).send(variant)).status).toBe(409);
    expect((await http().post(`/api/admin/products/${f.productId}/variants`).set(bearer(t.staff)).send({ ...variant, sku: 'NEW-2' })).status).toBe(409);
    const upd = await http().put(`/api/admin/products/${f.productId}/variants/${add.body.variant.id}`).set(bearer(t.staff)).send({ ...variant, stock_qty: 9, fit_scale: 1.06 });
    expect(upd.body.variant).toMatchObject({ stockQty: 9, fitScale: 1.06 });
    // A variant of an existing garment color is linked to that garment automatically.
    const navy = await http().post(`/api/admin/products/${f.productId}/variants`).set(bearer(t.staff)).send({ ...variant, sku: 'NAVY-XL', color_hex: '#284682', size: 'XL' });
    expect(navy.body.variant.garmentAssetId).toBe(f.approvedGarmentId);
    expect((await http().delete(`/api/admin/products/${f.productId}/variants/${add.body.variant.id}`).set(bearer(t.staff))).status).toBe(204);
  });

  it('uploads images as re-encoded WebP with random names and reorders them', async () => {
    const res = await http().post(`/api/admin/products/${f.productId}/images`).set(bearer(t.staff)).attach('images', await png(400, 500), 'a.png').attach('images', await png(300, 300), 'b.png');
    expect(res.status).toBe(201);
    expect(res.body.images).toHaveLength(2);
    const rows = await db('product_images').where({ product_id: f.productId }).orderBy('sort_order');
    for (const r of rows) {
      expect(r.path).toMatch(/^products\/\d+\/[0-9a-f-]{36}\.webp$/);
      expect((await sharp(fs.readFileSync(path.join(uploadRoot, r.path))).metadata()).format).toBe('webp');
    }
    const reordered = await http().put(`/api/admin/products/${f.productId}/images/order`).set(bearer(t.staff)).send({ order: [rows[1].id, rows[0].id] });
    expect(reordered.body.images[0].id).toBe(rows[1].id);
    const deleted = await http().delete(`/api/admin/products/${f.productId}/images/${rows[0].id}`).set(bearer(t.staff));
    expect(deleted.status, JSON.stringify(deleted.body)).toBe(204);
    expect(fs.existsSync(path.join(uploadRoot, rows[0].path))).toBe(false);
  });

  it('rejects disguised, oversized and bomb uploads', async () => {
    const url = `/api/admin/products/${f.productId}/images`;
    const fake = await http().post(url).set(bearer(t.staff)).attach('images', Buffer.from('<?php echo 1; ?>'), 'shell.png');
    expect(fake.status).toBe(400);
    const ext = await http().post(url).set(bearer(t.staff)).attach('images', await png(100, 100), 'x.svg');
    expect(ext.status).toBe(400);
    const big = await http().post(url).set(bearer(t.staff)).attach('images', Buffer.alloc(11 * 1024 * 1024, 1), 'big.png');
    expect(big.status).toBe(413);
    const bomb = await sharp({ create: { width: 7000, height: 7000, channels: 3, background: { r: 0, g: 0, b: 0 } } }).png({ compressionLevel: 9 }).toBuffer();
    const bombRes = await http().post(url).set(bearer(t.staff)).attach('images', bomb, 'bomb.png');
    expect(bombRes.status).toBe(400);
    expect(await db('product_images').where({ product_id: f.productId })).toHaveLength(0);
  });
});
