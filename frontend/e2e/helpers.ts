import type { Page } from '@playwright/test';

/** Demo accounts created by `npm run db:seed` (local development only). */
export const DEMO = {
  customer: { email: 'sara@example.com', password: 'Customer123!' },
  staff: { email: 'staff@store.local', password: 'Staff12345!' },
};

export async function login(page: Page, who: { email: string; password: string }, path = '/login') {
  await page.goto(path);
  await page.getByLabel('البريد الإلكتروني').fill(who.email);
  await page.getByLabel('كلمة المرور').fill(who.password);
  await page.getByRole('button', { name: 'دخول' }).click();
  await page.waitForURL((url) => !url.pathname.endsWith('/login'));
}

export const acceptCameraNotice = (page: Page) => page.addInitScript(() => localStorage.setItem('tryon_decart_camera_consent_v1', '1'));
