import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const axeTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(axeTags).analyze()
  expect(results.violations).toEqual([])
}

const horizontalOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    test('the Par view has no accessibility violations', async ({ page }) => {
      await page.goto('/')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expectNoAxeViolations(page)
    })

    // 320 CSS px is WCAG 1.4.10's reflow width: a 1280 px window at 400% zoom,
    // so it also covers 200% zoom.
    test('at 320 px wide the Par view reflows without horizontal scroll', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 })
      await page.goto('/')
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)
      await expectNoAxeViolations(page)
    })
  })
}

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
