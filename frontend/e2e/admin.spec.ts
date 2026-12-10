import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { DEMO, login } from './helpers';

const here = path.dirname(fileURLToPath(import.meta.url));
const SAMPLE = path.resolve(here, '../../backend/seed-assets/garments/tshirt-red.jpg');

test('create product → upload draft garment → approve → visible to customers', async ({ page, request }) => {
  const name = `قميص اختبار ${Date.now()}`;
  await login(page, DEMO.staff, '/admin/login');
  await expect(page.getByRole('heading', { name: 'نظرة عامة' })).toBeVisible();

  await page.goto('/admin/products/new');
  await page.getByLabel('اسم المنتج').fill(name);
  await page.getByLabel('السعر', { exact: true }).fill('75');
  await page.getByLabel('منشور').check();
  await page.getByRole('button', { name: 'حفظ المنتج' }).click();
  await expect(page).toHaveURL(/\/admin\/products\/\d+$/);
  const productId = page.url().split('/').pop();

  await page.getByRole('button', { name: 'إضافة صف' }).click();
  const row = page.locator('tbody tr').last();
  await row.getByLabel('اسم اللون').fill('أحمر');
  await row.getByLabel('اللون', { exact: true }).fill('#b42832');
  await row.getByLabel('المقاس', { exact: true }).fill('M');
  await row.getByLabel('SKU').fill(`E2E-${Date.now()}`);
  await row.getByLabel('المخزون').fill('5');
  await row.getByRole('button', { name: 'حفظ' }).click();
  await expect(page.getByText('تمت الإضافة')).toBeVisible();

  const card = page.getByRole('article', { name: 'صورة التجربة للون أحمر' });
  await card.locator('input[type=file]').setInputFiles(SAMPLE);
  await expect(card.getByRole('button', { name: 'اعتماد' })).toBeVisible();
  await card.getByRole('button', { name: 'اعتماد' }).click();
  await expect(card.getByText('معتمدة')).toBeVisible();

  const slug = (await (await request.get(`/api/products?search=${encodeURIComponent(name)}`)).json()).items[0].slug;
  const assets = await (await request.get(`/api/products/${encodeURIComponent(slug)}/tryon-assets`)).json();
  expect(assets.items).toHaveLength(1);
  expect(productId).toBeTruthy();

  await page.goto(`/product/${encodeURIComponent(slug)}`);
  await expect(page.getByRole('link', { name: 'جرّبها', exact: true })).toBeVisible();
});
