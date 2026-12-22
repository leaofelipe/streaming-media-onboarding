import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:5281' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'vite build && vite preview --port 5281 --strictPort',
    // Waiting for this process to print its address keeps a run from testing another run's server,
    // which waiting for a `url` would accept.
    wait: { stdout: /Local:.+5281/ },
    reuseExistingServer: false
  }
})
