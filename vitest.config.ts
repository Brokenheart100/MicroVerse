import { defineConfig } from 'vitest/config'

// Unit tests run in plain Node; e2e tests use @nuxt/test-utils/e2e with the
// installed Google Chrome channel (see tests/e2e/site.spec.ts). The Nuxt
// client-environment helpers (defineVitestConfig) are not needed here.
export default defineConfig({
  test: {
    include: ['tests/**/*.spec.ts'],
    environment: 'node',
    testTimeout: 120000,
    hookTimeout: 300000,
    fileParallelism: false,
  },
})
