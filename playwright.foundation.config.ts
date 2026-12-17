import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/platform',
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:3109' },
  webServer: {
    command: 'pnpm start --hostname 127.0.0.1 --port 3109',
    url: 'http://127.0.0.1:3109',
    reuseExistingServer: false,
  },
});
