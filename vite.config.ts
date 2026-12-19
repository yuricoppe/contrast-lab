import { readFileSync } from 'node:fs'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

/**
 * The response headers the deployed site sends (vercel.json is their single
 * source). `vite preview`, which the browser tests run against, sends the same
 * ones. The dev server does not: Vite injects inline styles there, which the
 * policy would block.
 */
type VercelJson = { headers: { source: string; headers: { key: string; value: string }[] }[] }
const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8')) as VercelJson
const siteHeaders = Object.fromEntries(vercel.headers.flatMap((rule) => rule.headers.map((h) => [h.key, h.value])))

export default defineConfig({
  plugins: [react()],
  preview: { headers: siteHeaders },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
})
