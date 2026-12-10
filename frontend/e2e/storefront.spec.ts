import { expect, test } from '@playwright/test';
import { DEMO, login } from './helpers';

test('browse → filter → product → add to cart → checkout', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'شوفها عليك قبل ما تشتريها' })).toBeVisible();

  await page.goto('/shop?hasTryOn=true');
  await page.getByRole('button', { name: 'فساتين' }).first().click();
  await expect(page).toHaveURL(/category=dresses/);
  await expect(page.getByRole('heading', { name: 'فستان صيفي' })).toBeVisible();
  await page.getByRole('button', { name: 'الكل' }).click();

  await page.getByRole('heading', { name: 'تيشيرت قطني كلاسيكي' }).click();
  await expect(page).toHaveURL(/\/product\/classic-cotton-tee/);
  await expect(page.getByRole('link', { name: 'جرّبها', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'M', exact: true }).click();
  await expect(page.getByText('متوفر', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'أضف إلى السلة' }).filter({ visible: true }).first().click();
  await expect(page.getByText('تمت الإضافة إلى السلة')).toBeVisible();

  await page.goto('/cart');
  await expect(page.getByText('تيشيرت قطني كلاسيكي')).toBeVisible();
  await page.getByRole('button', { name: 'إتمام الطلب' }).click();
  await expect(page).toHaveURL(/\/login\?next=%2Fcheckout/);

  await page.getByLabel('البريد الإلكتروني').fill(DEMO.customer.email);
  await page.getByLabel('كلمة المرور').fill(DEMO.customer.password);
  await page.getByRole('button', { name: 'دخول' }).click();
  await expect(page).toHaveURL(/\/checkout/);

  await page.getByLabel('الاسم الكامل').fill('سارة أحمد');
  await page.getByLabel('رقم الهاتف').fill('0591111111');
  await page.getByLabel('المدينة').fill('رام الله');
  await page.getByLabel('العنوان بالتفصيل').fill('شارع الإرسال، بناية 3');
  await page.getByRole('button', { name: 'تأكيد الطلب' }).click();
  await expect(page.getByRole('heading', { name: 'شكراً! تم استلام طلبك' })).toBeVisible();
  await expect(page.getByText(/ORD-\d{4}-\d{6}/)).toBeVisible();
});

test('customer sees order history', async ({ page }) => {
  await login(page, DEMO.customer);
  await page.goto('/account/orders');
  await expect(page.getByRole('heading', { name: 'طلباتي' })).toBeVisible();
  await expect(page.getByText(/ORD-/).first()).toBeVisible();
});
