import { defineConfig, devices } from '@playwright/test'

/**
 * Smoke tests on the production build (spec phase 5): onboarding, heat → AI task, TMR.
 * Locally they use the installed Google Chrome; set PW_CHANNEL= (empty) to use Playwright's Chromium
 * (`npx playwright install chromium` first), e.g. on CI.
 */
const channel = process.env.PW_CHANNEL ?? 'chrome'
/** Test a running site instead (e.g. the Netlify URL): PW_BASE_URL=https://… npm run test:e2e */
const external = process.env.PW_BASE_URL

export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: external ?? 'http://localhost:4174',
    ...devices['Pixel 5'],
    viewport: { width: 360, height: 800 },
    serviceWorkers: 'block', // every test starts from the network build, no cached version
    trace: 'retain-on-failure',
    ...(channel ? { channel } : {}),
  },
  webServer: external
    ? undefined
    : {
        command: 'npm run build && npx vite preview --port 4174 --strictPort --bypass-lock',
        url: 'http://localhost:4174',
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
      },
})
