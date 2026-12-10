import { storage } from '../../src/adapters/storage/index.js';
import { db } from '../../src/db/knex.js';
import { resetDatabase } from '../../src/db/seeds/reset.js';
import { hashPassword } from '../../src/modules/auth/auth.service.js';
import { loginGuard } from '../../src/modules/auth/loginGuard.js';
import { DEFAULT_SETTINGS } from '../../src/modules/settings/settings.defaults.js';
import { settingsRepo } from '../../src/modules/settings/settings.repository.js';
import { settingsService } from '../../src/modules/settings/settings.service.js';
import { png } from './images.js';

export const PASSWORD = 'Password123!';

export interface Fixtures {
  ownerId: number;
  staffId: number;
  customerId: number;
  otherCustomerId: number;
  categoryId: number;
  productId: number;
  draftProductId: number;
  variantM: number;
  variantL: number;
  variantRed: number;
  approvedGarmentId: number;
  pendingGarmentId: number;
}

/** Resets the test DB and inserts a small, known catalog. */
export async function seedFixtures(): Promise<Fixtures> {
  await resetDatabase(db);
  loginGuard.reset();
  settingsService.invalidate();
  await settingsRepo.upsertMany({ ...DEFAULT_SETTINGS, shipping_fee: 20, free_shipping_threshold: 300 });
  const hash = await hashPassword(PASSWORD);
  const user = async (email: string, role: string) => (await db('users').insert({ name: email.split('@')[0], email, password_hash: hash, role }))[0];
  const ownerId = await user('owner@test.local', 'owner');
  const staffId = await user('staff@test.local', 'staff');
  const customerId = await user('customer@test.local', 'customer');
  const otherCustomerId = await user('other@test.local', 'customer');
  const [categoryId] = await db('categories').insert({ name_ar: 'قمصان', slug: 'tops', sort_order: 1, is_active: true });
  const [productId] = await db('products').insert({
    category_id: categoryId, name_ar: 'تيشيرت اختبار', slug: 'test-tee', description_ar: 'وصف', base_price: 50,
    garment_type: 'top', is_published: true, is_featured: true, created_by: ownerId,
  });
  const [draftProductId] = await db('products').insert({ name_ar: 'مسودة', slug: 'draft', base_price: 10, garment_type: 'top', is_published: false });
  const originalKey = `garments/${productId}/original-test.png`;
  await storage.put(originalKey, await png());
  const [approvedGarmentId] = await db('garment_assets').insert({
    product_id: productId, color_hex: '#284682', color_name_ar: 'كحلي', original_path: originalKey, normalized_path: originalKey,
    status: 'approved',
  });
  const [pendingGarmentId] = await db('garment_assets').insert({
    product_id: productId, color_hex: '#b42832', color_name_ar: 'أحمر', original_path: originalKey, normalized_path: originalKey, status: 'draft',
  });
  const variant = async (color: string, hex: string, size: string, stock: number, garment: number | null, price: number | null = null) =>
    (await db('product_variants').insert({ product_id: productId, color_name_ar: color, color_hex: hex, size, sku: `SKU-${hex}-${size}`, stock_qty: stock, garment_asset_id: garment, price_override: price }))[0];
  const variantM = await variant('كحلي', '#284682', 'M', 5, approvedGarmentId);
  const variantL = await variant('كحلي', '#284682', 'L', 1, approvedGarmentId, 60);
  const variantRed = await variant('أحمر', '#b42832', 'M', 3, pendingGarmentId);
  return { ownerId, staffId, customerId, otherCustomerId, categoryId, productId, draftProductId, variantM, variantL, variantRed, approvedGarmentId, pendingGarmentId };
}
