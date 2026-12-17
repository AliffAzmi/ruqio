import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  use: { baseURL: 'http://127.0.0.1:3108', trace: 'retain-on-failure' },
  webServer: {
    command: 'pnpm start --hostname 127.0.0.1 --port 3108',
    url: 'http://127.0.0.1:3108',
    reuseExistingServer: false,
    env: { RUQIO_ENV: 'test' },
  },
});
