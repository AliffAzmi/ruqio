import { defineConfig } from '@playwright/test';
import base from './playwright.config';

// Test the explicitly started local dev preview; never starts a production build.
export default defineConfig({
  ...base,
  webServer: undefined,
  workers: 2,
  use: { ...base.use, baseURL: 'http://127.0.0.1:3000' },
});
