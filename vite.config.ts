import { readFileSync } from 'node:fs'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

/**
 * The response headers the deployed site sends (vercel.json is their single
 * source). `vite preview`, which the browser tests run against, sends the same
 * ones. The dev server does not: Vite injects inline styles there, which the
 * policy would block.
 */
type HeaderRule = { source: string; has?: unknown; missing?: unknown; headers: { key: string; value: string }[] }
const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8')) as { headers: HeaderRule[] }
// The preview applies every rule to every path, so it may only mirror catch-all, unconditional
// rules: a narrowed or conditional rule fails here instead of passing the e2e suite untested.
for (const rule of vercel.headers) {
  if (rule.source !== '/(.*)' || rule.has !== undefined || rule.missing !== undefined) {
    throw new Error(`vercel.json header rules must apply to every path ("/(.*)", no has/missing); got ${JSON.stringify(rule.source)}`)
  }
}
const siteHeaders = Object.fromEntries(vercel.headers.flatMap((rule) => rule.headers.map((h) => [h.key, h.value])))

export default defineConfig({
  plugins: [react()],
  preview: { headers: siteHeaders },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
})
