import { defineConfig, devices } from '@playwright/test';

/**
 * E2E tests. Start the stack first (API on :4000 with a seeded DB, web on :5173),
 * or let `webServer` start the web dev server. The try-on tests use Chromium's
 * fake camera; set E2E_PERSON_VIDEO=/path/to/person.y4m to feed a real recording.
 */
const fakeVideo = process.env.E2E_PERSON_VIDEO;

export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:5173',
    locale: 'ar',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        permissions: ['camera'],
        launchOptions: {
          args: [
            '--use-fake-ui-for-media-stream',
            '--use-fake-device-for-media-stream',
            ...(fakeVideo ? [`--use-file-for-fake-video-capture=${fakeVideo}`] : []),
            '--use-angle=swiftshader',
            '--enable-unsafe-swiftshader',
            '--ignore-gpu-blocklist',
          ],
        },
      },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
