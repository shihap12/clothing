import { expect, test } from '@playwright/test';
import { acceptCameraNotice } from './helpers';

const slug = 'classic-cotton-tee';
const product = {
  id: 7,
  slug,
  nameAr: 'تيشيرت قطني',
  basePrice: 59,
  compareAtPrice: null,
  garmentType: 'top',
  isPublished: true,
  isFeatured: false,
  hasTryOn: true,
  tryOnPrompt: null,
  coverUrl: null,
  createdAt: '2026-01-01',
  descriptionAr: null,
  category: null,
  images: [],
  variants: [],
  colors: [{ colorHex: '#222222', colorNameAr: 'أسود', hasTryOn: true, sizes: [] }],
};

async function mockTryOnApi(page: Parameters<typeof acceptCameraNotice>[0]) {
  await page.route('**/api/products/classic-cotton-tee/tryon-assets**', (route) => route.fulfill({
    json: {
      items: [{
        id: 11,
        productId: 7,
        colorHex: '#222222',
        colorNameAr: 'أسود',
        garmentType: 'top',
        originalUrl: '/uploads/tee.jpg',
        normalizedUrl: '/uploads/tee-normalized.png',
        tryonPrompt: null,
      }],
    },
  }));
  await page.route('**/api/products/classic-cotton-tee', (route) => route.fulfill({ json: { product } }));
  await page.route('**/api/products?*', (route) => route.fulfill({ json: { items: [], page: 1, pageSize: 12, total: 0 } }));
  await page.route('**/api/tryon/status', (route) => route.fulfill({
    json: { enabled: true, model: 'lucy-vton-latest', maxSessionSeconds: 300, remainingBudgetUsd: 10, activeSessions: 0, reason: null },
  }));
}

test('consent clearly explains that the camera stream goes to Decart', async ({ page }) => {
  await page.goto(`/try-on/${slug}`);
  await expect(page.getByRole('dialog', { name: 'قبل تشغيل الكاميرا' })).toBeVisible();
  await expect(page.getByText(/مباشرة إلى Decart/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'موافق، ابدأ' })).toBeVisible();
});

test('does not present a raw camera feed as try-on if Decart cannot connect', async ({ page }) => {
  test.setTimeout(30_000);
  await acceptCameraNotice(page);
  await mockTryOnApi(page);
  await page.route('**/api/tryon/session', (route) => route.fulfill({
    status: 503,
    json: { error: { code: 'LIVE_TRYON_PROVIDER_ERROR', message: 'Provider unavailable' } },
  }));

  await page.goto(`/try-on/${slug}?color=%23222222`);
  await page.getByRole('button', { name: 'تشغيل الكاميرا' }).click();
  await expect(page.getByRole('alert')).toContainText('تعذّر الاتصال بخدمة التجربة', { timeout: 15_000 });
  const output = page.getByLabel('معاينة التجربة المباشرة');
  await expect(output).toHaveCSS('opacity', '0');
  expect(await output.evaluate((element) => (element as HTMLVideoElement).srcObject)).toBeNull();
});

test('camera permission denial shows recovery guidance', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('tryon_decart_camera_consent_v1', '1');
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: () => Promise.reject(new DOMException('denied', 'NotAllowedError')) },
    });
  });
  await mockTryOnApi(page);
  await page.goto(`/try-on/${slug}`);
  await page.getByRole('button', { name: 'تشغيل الكاميرا' }).click();
  await expect(page.getByRole('alert')).toContainText('تم رفض إذن الكاميرا');
});
