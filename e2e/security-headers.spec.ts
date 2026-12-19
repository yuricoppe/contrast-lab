import { expect, test } from '@playwright/test'

// The production build is served with the same headers as vercel.json (vite preview reads it).

test('the site is served with the security-header baseline', async ({ request }) => {
  const response = await request.get('/')
  const headers = response.headers()
  const csp = headers['content-security-policy'] ?? ''

  for (const directive of ["default-src 'self'", "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'"]) {
    expect(csp).toContain(directive)
  }
  expect(csp).not.toContain('unsafe-inline')
  expect(headers['x-content-type-options']).toBe('nosniff')
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin')
})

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
