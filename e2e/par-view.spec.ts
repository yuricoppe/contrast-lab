import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const axeTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']
const SAMPLE = '[role="img"][aria-label^="Amostra"]'

/**
 * Runs axe on the whole view. The pair sample shows the person's own colours,
 * which may fail on purpose (the example does), so it is checked for every rule
 * except colour contrast (spec: Testes de UI).
 */
async function expectNoAxeViolations(page: Page) {
  const view = await new AxeBuilder({ page }).withTags(axeTags).exclude(SAMPLE).analyze()
  expect(view.violations).toEqual([])
  const sample = await new AxeBuilder({ page }).withTags(axeTags).include(SAMPLE).disableRules(['color-contrast']).analyze()
  expect(sample.violations).toEqual([])
}

const horizontalOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

const foregroundField = (page: Page) => page.getByRole('textbox', { name: 'Cor do primeiro plano', exact: true })
const backgroundField = (page: Page) => page.getByRole('textbox', { name: 'Cor de fundo', exact: true })
const resultRow = (page: Page, use: string) =>
  page.getByRole('table', { name: 'Resultado por uso' }).getByRole('row', { name: new RegExp(`^${use}`) })

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    test('the example and a checked pair have no accessibility violations', async ({ page }) => {
      await page.goto('/')
      await expect(page.getByText('Exemplo: troque as cores para verificar as suas')).toBeVisible()
      await expectNoAxeViolations(page)

      await foregroundField(page).fill('#1F2937')
      await expect(page.getByText('Exemplo: troque as cores para verificar as suas')).toBeHidden()
      await page.getByText('O que significam estes critérios').click()
      await expectNoAxeViolations(page)
    })

    // 320 CSS px is WCAG 1.4.10's reflow width: a 1280 px window at 400% zoom,
    // so it also covers 200% zoom.
    test('at 320 px wide the Par view reflows and each verdict keeps its level', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 })
      await page.goto('/')
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)
      await expect(resultRow(page, 'Texto normal').getByText('AA: ', { exact: false }).first()).toBeVisible()
      await expect(resultRow(page, 'Elemento gráfico')).toContainText('AAA: não se aplica', { useInnerText: true })
      await expectNoAxeViolations(page)
    })
  })
}

test('the whole check works from the keyboard, in visual order', async ({ page }) => {
  await page.goto('/')
  const order = [
    foregroundField(page),
    page.getByLabel('Escolher cor do primeiro plano', { exact: true }),
    page.getByRole('button', { name: 'Inverter cores' }),
    backgroundField(page),
    page.getByLabel('Escolher cor de fundo', { exact: true }),
    page.getByText('O que significam estes critérios'),
  ]
  for (const target of order) {
    await page.keyboard.press('Tab')
    await expect(target).toBeFocused()
  }

  await page.keyboard.press('Enter')
  await expect(page.getByText('Texto grande é a partir de 24 px', { exact: false })).toBeVisible()
})

test('typing a pair updates the result and announces it once typing stops', async ({ page }) => {
  await page.goto('/')
  const live = page.locator('[aria-live="polite"]')
  await expect(live).toHaveText('')

  await foregroundField(page).click()
  await page.keyboard.press('ControlOrMeta+A')
  await page.keyboard.type('#767676')

  await expect(page.getByText('4,54:1')).toBeVisible()
  await expect(resultRow(page, 'Texto normal')).toContainText('Passa — 1.4.3, mínimo 4,5:1')
  await expect(resultRow(page, 'Texto normal')).toContainText('Falha — 1.4.6, mínimo 7:1')
  await expect(resultRow(page, 'Elemento gráfico')).toContainText('Não se aplica', { useInnerText: true })
  await expect(live).toHaveText('Razão 4,54 para 1. Passa em 4 de 5 critérios.')
})

test('a value still being typed leaves the last result on screen', async ({ page }) => {
  await page.goto('/')
  await backgroundField(page).fill('#FF')
  await expect(page.getByText('3,94:1')).toBeVisible()
  await expect(backgroundField(page)).toHaveValue('#FF')
})

test('inverting swaps the two colours', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Inverter cores' }).click()
  await expect(foregroundField(page)).toHaveValue('#FFFFFF')
  await expect(backgroundField(page)).toHaveValue('#808080')
  await expect(page.getByRole('img', { name: 'Amostra: #FFFFFF sobre #808080' })).toBeVisible()
})

test('the Par view follows the system colour scheme', async ({ page }) => {
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor)

  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  const light = await background()

  await page.emulateMedia({ colorScheme: 'dark' })
  expect(await background()).not.toBe(light)
})

// WCAG 1.4.4: text follows the user's font size setting (sizes in rem, not px).
test('text grows with the user font size', async ({ page }) => {
  const headingSize = () =>
    page.getByRole('heading', { level: 1 }).evaluate((el) => parseFloat(getComputedStyle(el).fontSize))

  await page.goto('/')
  const normal = await headingSize()

  await page.addStyleTag({ content: 'html { font-size: 200%; }' })
  expect(await headingSize()).toBeGreaterThanOrEqual(normal * 1.9)
})
