import { expect, test } from '@playwright/test'

// The production build is served with the same headers as vercel.json (vite preview reads it).

/** "default-src 'self'; frame-ancestors 'none'" → { 'default-src': ["'self'"], 'frame-ancestors': ["'none'"] } */
function parseCsp(header: string): Record<string, string[]> {
  return Object.fromEntries(
    header
      .split(';')
      .map((d) => d.trim().split(/\s+/))
      .filter(([name]) => name)
      .map(([name, ...sources]) => [name!.toLowerCase(), sources]),
  )
}

// Sources that would reopen script or style injection, or load from anywhere.
const TOO_WIDE = ['*', "'unsafe-inline'", "'unsafe-eval'", "'unsafe-hashes'", 'data:', 'blob:', 'http:', 'https:']

for (const path of ['/', '/?fg=1F2937&bg=FFFFFF']) {
  test(`${path} is served with the security-header baseline`, async ({ request }) => {
    const headers = (await request.get(path)).headers()
    const csp = parseCsp(headers['content-security-policy'] ?? '')

    expect(csp['default-src']).toEqual(["'self'"])
    expect(csp['frame-ancestors']).toEqual(["'none'"])
    expect(csp['base-uri']).toEqual(["'self'"])
    expect(csp['form-action']).toEqual(["'self'"])
    for (const sources of Object.values(csp)) {
      expect(sources.filter((s) => TOO_WIDE.includes(s.toLowerCase()))).toEqual([])
    }
    expect(headers['x-content-type-options']).toBe('nosniff')
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin')
  })
}

test('the whole check runs without a single CSP violation', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.addInitScript(() => {
    const seen: string[] = []
    Object.assign(window, { cspViolations: seen })
    document.addEventListener('securitypolicyviolation', (e) => seen.push(`${e.violatedDirective} ${e.blockedURI}`))
  })
  await page.goto('/?fg=1F2937&bg=FFFFFF')

  const foreground = page.getByRole('textbox', { name: 'Cor do primeiro plano', exact: true })
  await foreground.fill('#00000080')
  await foreground.fill('azul')
  await foreground.blur()
  await foreground.fill('#3A5A40')
  await page.getByRole('button', { name: 'Inverter cores' }).click()
  await page.getByRole('button', { name: 'Copiar link' }).click()
  await page.getByText('O que significam estes critérios').click()
  await expect(page.getByText('Link copiado')).toBeVisible()

  expect(await page.evaluate(() => (window as unknown as { cspViolations: string[] }).cspViolations)).toEqual([])
})
