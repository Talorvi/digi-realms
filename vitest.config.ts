import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      'apps/web/vitest.config.ts',
      'packages/contracts/vitest.config.ts',
      'packages/domain/vitest.config.ts',
      'packages/content/vitest.config.ts',
      'packages/test-support/vitest.config.ts',
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary'],
      reportsDirectory: 'coverage',
      exclude: ['**/generated/**', '**/*.config.*', '**/*.type-test.ts'],
    },
  },
});
