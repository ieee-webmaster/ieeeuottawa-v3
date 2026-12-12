import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: 'jsdom',
    hookTimeout: 60000,
    setupFiles: ['./vitest.setup.ts'],
    include: ['tests/int/**/*.{test,spec}.{ts,tsx}'],
    allowOnly: false,
    expect: { requireAssertions: true },
  },
})
