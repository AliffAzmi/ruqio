import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      'server-only': fileURLToPath(new URL('./tests/helpers/server-only.ts', import.meta.url)),
    },
  },
  test: {
    include: ['tests/**/*.integration.test.ts'],
    testTimeout: 30000,
    hookTimeout: 60000,
    fileParallelism: false,
    coverage: {
      provider: 'v8',
      thresholds: { lines: 70, branches: 90, statements: 70, functions: 70 },
      include: [
        'src/server/workflows/*.ts',
        'src/db/transaction.ts',
        'src/modules/identity/infrastructure/actors.ts',
        'src/modules/identity/infrastructure/create-auth.ts',
        'src/modules/admin/infrastructure/admin-auth.ts',
        'src/worker/outbox.ts',
        'src/modules/entitlements/index.ts',
        'src/modules/families/contracts.ts',
        'src/modules/children/contracts.ts',
      ],
      reporter: ['text', 'json-summary'],
      reportsDirectory: 'coverage/integration',
    },
  },
});
