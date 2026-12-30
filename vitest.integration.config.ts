import { defineConfig } from 'vitest/config'

// Tes integrasi Level 2 terhadap Supabase lokal. Berjalan berurutan karena berbagi satu database dan kotak masuk.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/integration/**/*.test.ts'],
    fileParallelism: false,
    sequence: { concurrent: false },
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
})
