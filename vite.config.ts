/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // The sample page is its own page, at /sample.
  build: { rolldownOptions: { input: ['index.html', 'sample.html'] } },
  // Saved progress is tied to the address, so the guide never moves to another port.
  server: { port: 5280, strictPort: true },
  test: { include: ['src/**/*.test.{ts,tsx}', 'tools/**/*.test.ts'] }
})
