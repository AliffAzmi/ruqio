import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.unit.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/contracts/**/*.ts', 'src/server/config/**/*.ts', 'src/i18n/config.ts'],
      reporter: ['text', 'json-summary'],
      thresholds: { lines: 70, branches: 90, functions: 70, statements: 70 },
    },
  },
});
