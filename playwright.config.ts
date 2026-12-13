import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'
const edge = existsSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe')
export default defineConfig({
  testDir: 'tests',
  workers: 2,
  timeout: 75000,
  expect: { timeout: 10000 },
  use: {
    baseURL: 'http://127.0.0.1:4173',
    channel: edge ? 'msedge' : undefined,
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: false,
  },
})
