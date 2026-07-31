import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tools/combat-balance/**/*.test.ts'],
    environment: 'node',
    testTimeout: 60_000,
  },
});
