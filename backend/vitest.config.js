import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    env: {
      DB_DRIVER: 'pglite',
      PGLITE_DIR: 'memory://',
      JWT_SECRET: 'test-jwt-secret-key-for-vitest-runs',
    },
    testTimeout: 30000,
  },
});
