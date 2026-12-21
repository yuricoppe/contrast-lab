import { defineConfig, devices } from '@playwright/test'

const port = 4173

// E2E_BASE_URL runs the suite against a deployment instead of a local build,
// such as the staged deployment of a release. A protected Vercel deployment
// also needs VERCEL_AUTOMATION_BYPASS_SECRET (Deployment Protection, Protection
// Bypass for Automation); it is sent as a header and never written anywhere.
const target = process.env.E2E_BASE_URL
const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  globalSetup: target ? './e2e/reach-target.ts' : undefined,
  use: {
    baseURL: target ?? `http://localhost:${port}`,
    trace: 'retain-on-failure',
    extraHTTPHeaders: bypass ? { 'x-vercel-protection-bypass': bypass, 'x-vercel-set-bypass-cookie': 'true' } : undefined,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Tests run against the production build, as users get it.
  webServer: target
    ? undefined
    : {
        command: `pnpm build && pnpm preview --port ${port} --strictPort`,
        port,
        reuseExistingServer: !process.env.CI,
      },
})
