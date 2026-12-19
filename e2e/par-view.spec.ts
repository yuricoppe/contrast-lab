import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const axeTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']
const SAMPLE = '[role="img"][aria-label^="Amostra"], .par-view__correction-swatch'

/**
 * Runs axe on the whole view. The pair sample and the Correção's before and
 * after swatches show the person's own colours, which may fail on purpose (the
 * example does), so they are checked for every rule except colour contrast
 * (specs: Testes de UI).
 */
async function expectNoAxeViolations(page: Page) {
  const view = await new AxeBuilder({ page }).withTags(axeTags).exclude(SAMPLE).analyze()
  expect(view.violations).toEqual([])
  if ((await page.locator(SAMPLE).count()) === 0) return // no result, no sample
  const sample = await new AxeBuilder({ page }).withTags(axeTags).include(SAMPLE).disableRules(['color-contrast']).analyze()
  expect(sample.violations).toEqual([])
}

const horizontalOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

const foregroundField = (page: Page) => page.getByRole('textbox', { name: 'Cor do primeiro plano', exact: true })
const backgroundField = (page: Page) => page.getByRole('textbox', { name: 'Cor de fundo', exact: true })
const correctionRegion = (page: Page) => page.getByRole('region', { name: 'Correção' })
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

    test('the invalid and transparent-background states have no accessibility violations', async ({ page }) => {
      await page.goto('/')
      await foregroundField(page).fill('rgb(0,0,0)')
      await foregroundField(page).blur()
      await expect(page.getByText('Sem resultado: corrija a cor do primeiro plano.')).toBeVisible()
      await expectNoAxeViolations(page)

      await foregroundField(page).fill('#000000')
      await backgroundField(page).fill('#FFFFFF80')
      await backgroundField(page).blur()
      await expect(page.getByText('O fundo não pode ser transparente', { exact: false })).toBeVisible()
      await expectNoAxeViolations(page)

      await backgroundField(page).fill('#FFFFFF')
      await foregroundField(page).fill('#00000080')
      await expect(page.getByText('Calculado com a cor resultante sobre o fundo', { exact: false })).toBeVisible()
      await expectNoAxeViolations(page)
    })

    // One link per Correção state (docs/specs/corrigir-par-de-cores.md, matriz de estados).
    test('each Correção state has no accessibility violations and fits at 320 px', async ({ page }) => {
      const states = [
        ['?fg=757575&bg=757575', 'Mais clara'],
        ['?fg=1F2937&bg=FFFFFF', 'O par já atinge o Alvo. Nenhuma correção necessária.'],
        ['?fg=1F293733&bg=FFFFFF', 'A Correção mantém a transparência de 20%, e com ela nenhuma cor chega lá.'],
        ['?fg=6B7280B3&bg=FFFFFF', 'Mantém a transparência de 70%'],
        ['?fg=000000&bg=808080&alvo=normal-aaa', 'Corrigir a cor de fundo'],
        ['?fg=808080&bg=000000&alvo=normal-aaa&muda=bg', 'Corrigir a cor do primeiro plano'],
        ['?fg=6B7280B3&bg=FFFFFF&muda=bg', 'O primeiro plano tem transparência de 70% e se mistura a qualquer fundo, então nenhum fundo chega lá.'],
        ['?fg=777777&bg=777777&alvo=normal-aaa', 'Mudar só uma das cores não basta para chegar a 7:1. Escolha outro Alvo.'],
      ] as const
      for (const width of [1280, 320]) {
        await page.setViewportSize({ width, height: 800 })
        for (const [search, shown] of states) {
          await page.goto('/' + search)
          await expect(correctionRegion(page).getByText(shown)).toBeVisible()
          expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)
          await expectNoAxeViolations(page)
        }
      }
    })

    test('right after applying a Correção there are no accessibility violations, wide or narrow', async ({ page }) => {
      for (const width of [1280, 320]) {
        await page.setViewportSize({ width, height: 800 })
        await page.goto('/')
        await page.getByRole('button', { name: /^Aplicar #767676/ }).click()
        await expect(correctionRegion(page).getByText('Correção aplicada')).toBeVisible()
        // Measured once its 200 ms fade has ended: mid-fade the text is meant to be faint.
        await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0)
        expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)
        await expectNoAxeViolations(page)
      }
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

for (const width of [1280, 320]) {
  test(`the whole check works from the keyboard, in visual order, at ${width} px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 })
  await page.goto('/')
  const order = [
    foregroundField(page),
    page.getByLabel('Escolher cor do primeiro plano', { exact: true }),
    page.getByRole('button', { name: 'Inverter cores' }),
    backgroundField(page),
    page.getByLabel('Escolher cor de fundo', { exact: true }),
    page.getByRole('button', { name: 'Copiar link' }),
    // The Correção region, after the table: the colour that changes, the Alvo, then each Correção (#28, #29).
    page.getByRole('radio', { name: 'Primeiro plano' }),
    page.getByRole('combobox', { name: 'Alvo' }),
    page.getByRole('button', { name: /^Aplicar #767676/ }),
    page.getByText('O que significam estes critérios'),
  ]
  for (const target of order) {
    await page.keyboard.press('Tab')
    await expect(target).toBeFocused()
  }
  // Only visiting the fields changes nothing: it is still the example.
  await expect(page.getByText('Exemplo: troque as cores para verificar as suas')).toBeVisible()

  const explanation = page.getByText('Texto grande é a partir de 24 px', { exact: false })
  await expect(explanation).toBeHidden()
  await page.keyboard.press('Enter')
  await expect(explanation).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(explanation).toBeHidden()
  })
}

test('typing a pair updates the result table', async ({ page }) => {
  await page.goto('/')
  await foregroundField(page).fill('#767676')

  await expect(page.getByText('4,54:1')).toBeVisible()
  await expect(resultRow(page, 'Texto normal')).toContainText('Passa — 1.4.3, mínimo 4,5:1')
  await expect(resultRow(page, 'Texto normal')).toContainText('Falha — 1.4.6, mínimo 7:1')
  await expect(resultRow(page, 'Elemento gráfico')).toContainText('Não se aplica', { useInnerText: true })
})

// The clock is driven by hand (no sleeps): keys 200 ms apart, then a 500 ms pause.
test('the result is announced only after typing stops, never on load or mid-word', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  const live = page.locator('main > [aria-live="polite"]')
  await page.clock.runFor(1000)
  await expect(live).toHaveText('')

  await foregroundField(page).fill('')
  for (const key of '#123456') {
    await foregroundField(page).press(key)
    await page.clock.runFor(200)
  }
  // "#123" is already a colour on the way; it must not be read out.
  await expect(live).toHaveText('')

  await page.clock.runFor(500)
  await expect(live).toHaveText('Razão 12,71 para 1. Passa em 5 de 5 critérios.')
})

test('inverting says which colours moved, since the ratio stays the same', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  await page.getByRole('button', { name: 'Inverter cores' }).click()
  await page.clock.runFor(500)

  await expect(page.getByRole('img', { name: 'Amostra: #FFFFFF sobre #808080' })).toBeVisible()
  await expect(page.locator('main > [aria-live="polite"]')).toHaveText(
    'Cores invertidas: #FFFFFF sobre #808080. Razão 3,94 para 1. Passa em 2 de 5 critérios.',
  )
})

// Between the narrow breakpoint and ~760 px (200% zoom on a laptop) the three
// columns must shrink, not overflow or overlap.
test('at 700 px the fields fit and both colour pickers can be reached', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 900 })
  await page.goto('/')
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)
  for (const name of ['Escolher cor do primeiro plano', 'Escolher cor de fundo']) {
    await page.getByLabel(name, { exact: true }).click({ trial: true })
  }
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

  // Through the CSSOM: the site's CSP blocks injected <style> elements, as it should.
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%'
  })
  expect(await headingSize()).toBeGreaterThanOrEqual(normal * 1.9)
})

test('a value that is not a colour shows its error only once the field is left, then clears', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  const error = page.getByText('Não é uma cor. Use hex, por exemplo #1F2937.')
  const table = page.getByRole('table', { name: 'Resultado por uso' })

  await foregroundField(page).fill('rgb(0,0,0)')
  await expect(error).toBeHidden()
  await expect(table).toBeVisible()

  await foregroundField(page).blur()
  await expect(error).toBeVisible()
  await expect(foregroundField(page)).toHaveAttribute('aria-invalid', 'true')
  await expect(foregroundField(page)).toHaveAccessibleDescription(/Não é uma cor/)
  await expect(table).toBeHidden()
  await expect(page.getByText('Sem resultado: corrija a cor do primeiro plano.')).toBeVisible()
  await page.clock.runFor(500)
  await expect(page.locator('main > [aria-live="polite"]')).toHaveText(
    'Sem resultado: corrija a cor do primeiro plano. Não é uma cor. Use hex, por exemplo #1F2937.',
  )

  await foregroundField(page).fill('#000000')
  await expect(error).toBeHidden()
  await expect(foregroundField(page)).toHaveAttribute('aria-invalid', 'false')
  await expect(table).toBeVisible()
})

test('a pasted value that is not a colour shows its error at once, and a long one stays inside the field', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/')
  await page.evaluate((text) => navigator.clipboard.writeText(text), 'x'.repeat(500))

  await backgroundField(page).click()
  await page.keyboard.press('ControlOrMeta+A')
  await page.keyboard.press('ControlOrMeta+V')

  await expect(backgroundField(page)).toBeFocused()
  await expect(page.getByText('Não é uma cor. Use hex, por exemplo #1F2937.')).toBeVisible()
  await expect(page.getByText('Sem resultado: corrija a cor de fundo.')).toBeVisible()
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)
  await expectNoAxeViolations(page)
})

test('a transparent foreground is judged as composited over the background', async ({ page }) => {
  await page.goto('/')
  await foregroundField(page).fill('#00000080')
  await expect(page.getByText('Calculado com a cor resultante sobre o fundo: #7F7F7F')).toBeVisible()
  await expect(page.getByRole('img', { name: 'Amostra: #7F7F7F sobre #FFFFFF' })).toBeVisible()
})

test('Enter in a field counts as leaving it', async ({ page }) => {
  await page.goto('/')
  await foregroundField(page).fill('rgb(0,0,0)')
  await foregroundField(page).press('Enter')
  await expect(foregroundField(page)).toBeFocused()
  await expect(page.getByText('Não é uma cor. Use hex, por exemplo #1F2937.')).toBeVisible()
})

test.describe('the Correção', () => {
  test('the example shows the nearest darker grey, before and after, and how much lightness changed', async ({ page }) => {
    await page.goto('/')
    const region = correctionRegion(page)
    // Below the result table, as variant A draws it.
    const tableBottom = (await page.getByRole('table', { name: 'Resultado por uso' }).boundingBox())!.y
    expect((await region.boundingBox())!.y).toBeGreaterThan(tableBottom)

    await expect(region.getByRole('radio', { name: 'Primeiro plano' })).toBeChecked()
    await expect(region.getByRole('combobox', { name: 'Alvo' })).toHaveAccessibleDescription('1.4.3, mínimo 4,5:1')
    const options = region.getByRole('listitem')
    await expect(options).toHaveCount(1)
    await expect(options.getByRole('heading', { name: 'Mais escura' })).toBeVisible()
    // Only one direction exists: nothing is said about the other.
    await expect(region).not.toContainText('Mais clara')
    await expect(region).not.toContainText('Nenhuma correção')
    await expect(options).toContainText('Antes: #808080, 3,94:1')
    await expect(options).toContainText('Depois: #767676, 4,54:1')
    await expect(options).toContainText(/Luminosidade \d+,\d% → \d+,\d% \(−\d+,\d pontos?\)/)
    await expect(region.getByRole('img', { name: '#767676 sobre #FFFFFF' })).toBeVisible()
  })

  // The arrow between before and after only makes sense while they sit side by side.
  test('shows the arrow only where before and after sit side by side', async ({ page }) => {
    for (const width of [1280, 760, 560, 320]) {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/?fg=757575&bg=757575')
      for (const card of await correctionRegion(page).getByRole('listitem').all()) {
        const [before, after] = await Promise.all([card.getByText('Antes:').boundingBox(), card.getByText('Depois:').boundingBox()])
        const sideBySide = Math.abs(before!.y - after!.y) < 1
        await expect(card.getByText('→', { exact: true }), `${width} px`).toBeVisible({ visible: sideBySide })
      }
    }
  })

  test('is not there while there is no result', async ({ page }) => {
    await page.goto('/?fg=zzz&bg=FFFFFF')
    await expect(page.getByText('Sem resultado: corrija a cor do primeiro plano.')).toBeVisible()
    await expect(correctionRegion(page)).toHaveCount(0)
  })
})

test.describe('applying a Correção', () => {
  const live = (page: Page) => page.locator('main > [aria-live="polite"]')

  test('from the keyboard: applies in the Exemplo, moves focus to Desfazer, and undoes back to the same Correção', async ({ page }) => {
    await page.goto('/')
    const historyLength = await page.evaluate(() => history.length)
    const apply = page.getByRole('button', { name: 'Aplicar #767676, mais escura, 4,54:1', exact: true })
    await expect(apply).toHaveText('Aplicar #767676')

    await apply.focus()
    await page.keyboard.press('Enter')
    const undo = correctionRegion(page).getByRole('button', { name: 'Desfazer' })
    await expect(undo).toBeFocused()
    await expect(foregroundField(page)).toHaveValue('#767676')
    await expect(page.getByText('Exemplo: troque as cores para verificar as suas')).toBeHidden()
    await expect(correctionRegion(page)).toContainText('O par já atinge o Alvo.')
    await expect(live(page)).toHaveText(/^Correção aplicada: #767676 no primeiro plano\. Razão 4,54 para 1\./)
    await expect(page).toHaveURL(/\?fg=767676&bg=FFFFFF$/)
    // The address is replaced, not pushed: Back does not undo.
    expect(await page.evaluate(() => history.length)).toBe(historyLength)
    // The region follows the table: Desfazer comes after Copiar link and before the colour that changes.
    await page.keyboard.press('Tab')
    await expect(correctionRegion(page).getByRole('radio', { name: 'Primeiro plano' })).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Shift+Tab')
    await expect(page.getByRole('button', { name: 'Copiar link' })).toBeFocused()

    await undo.focus()
    await page.keyboard.press('Enter')
    await expect(apply).toBeFocused()
    await expect(foregroundField(page)).toHaveValue('#808080')
    await expect(undo).toHaveCount(0)
    await expect(live(page)).toHaveText(/^Correção desfeita: #808080 no primeiro plano\. Razão 3,94 para 1\./)
    await expect(page).toHaveURL(/\?fg=808080&bg=FFFFFF$/)
  })

  test('puts Desfazer away from the apply button, so a double click cannot apply and undo', async ({ page }) => {
    await page.goto('/')
    const applied = (await page.getByRole('button', { name: /^Aplicar #767676/ }).boundingBox())!
    await page.getByRole('button', { name: /^Aplicar #767676/ }).dblclick()
    await expect(foregroundField(page)).toHaveValue('#767676')
    const undo = (await correctionRegion(page).getByRole('button', { name: 'Desfazer' }).boundingBox())!
    const overlaps = undo.x < applied.x + applied.width && applied.x < undo.x + undo.width && undo.y < applied.y + applied.height && applied.y < undo.y + undo.height
    expect(overlaps).toBe(false)
  })

  test('shows the confirmation without a transition when motion is reduced', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.getByRole('button', { name: /^Aplicar #767676/ }).click()
    const confirmation = correctionRegion(page).getByText('Correção aplicada')
    await expect(confirmation).toBeVisible()
    expect(await confirmation.evaluate((el) => getComputedStyle(el).transitionDuration.split(',').every((d) => parseFloat(d) === 0))).toBe(true)
  })

  test('offers Desfazer until the pair changes, not after a reload', async ({ page }) => {
    await page.goto('/?fg=6B7280B3&bg=FFFFFF')
    await correctionRegion(page).getByRole('button', { name: /^Aplicar / }).first().click()
    await expect(foregroundField(page)).toHaveValue(/^#[0-9A-F]{6}B3$/)
    const undo = correctionRegion(page).getByRole('button', { name: 'Desfazer' })
    await expect(undo).toBeVisible()

    await page.reload()
    await expect(undo).toHaveCount(0)

    await page.goto('/')
    await page.getByRole('button', { name: /^Aplicar #767676/ }).click()
    await expect(undo).toBeVisible()
    await foregroundField(page).fill('#757575')
    await expect(undo).toHaveCount(0)
    await expect(correctionRegion(page).getByText('Correção aplicada')).toBeHidden()
  })
})

test.describe('choosing the Alvo and the colour that changes', () => {
  const live = (page: Page) => page.locator('main > [aria-live="polite"]')

  test('from the keyboard: picks a stricter Alvo, reaches Alvo inalcançável and accepts the offer', async ({ page }) => {
    // #000000 on #808080 is 5,3:1: it passes AA; for AAA only a lighter background helps.
    await page.goto('/?fg=000000&bg=808080')
    const region = correctionRegion(page)
    await expect(region).toContainText('O par já atinge o Alvo.')

    // The group comes right after Copiar link, and arrows switch it.
    await page.getByRole('button', { name: 'Copiar link' }).focus()
    await page.keyboard.press('Tab')
    const foreground = region.getByRole('radio', { name: 'Primeiro plano' })
    await expect(foreground).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(region.getByRole('radio', { name: 'Fundo' })).toBeChecked()
    await page.keyboard.press('ArrowLeft')
    await expect(foreground).toBeChecked()

    await page.keyboard.press('Tab')
    const alvo = region.getByRole('combobox', { name: 'Alvo' })
    await expect(alvo).toBeFocused()
    await alvo.selectOption({ label: 'Texto normal, AAA' })
    await expect(alvo).toHaveAccessibleDescription('1.4.6, mínimo 7:1')
    await expect(region).toContainText('Mudar a cor do primeiro plano não basta: nem a mais clara nem a mais escura chega a 7:1.')
    await expect(live(page)).toHaveText('Mudar a cor do primeiro plano não basta: nem a mais clara nem a mais escura chega a 7:1.')
    await expect(page).toHaveURL(/\?fg=000000&bg=808080&alvo=normal-aaa$/)

    await page.keyboard.press('Tab')
    const offer = region.getByRole('button', { name: 'Corrigir a cor de fundo' })
    await expect(offer).toBeFocused()
    await page.keyboard.press('Enter')
    const background = region.getByRole('radio', { name: 'Fundo' })
    await expect(background).toBeChecked()
    await expect(background).toBeFocused()
    await expect(live(page)).toHaveText('1 correção para texto normal, AAA.')
    await expect(page).toHaveURL(/&alvo=normal-aaa&muda=bg$/)
    await expect(region.getByRole('button', { name: /^Aplicar #[0-9A-F]{6}, mais clara, / })).toBeVisible()
  })

  test('says the new state again when a choice leads back to the same words', async ({ page }) => {
    await page.goto('/?fg=757575&bg=757575')
    const region = correctionRegion(page)
    await region.getByRole('radio', { name: 'Fundo' }).check()
    await expect(live(page)).toHaveText('2 correções para texto normal, AA.')
    await region.getByRole('radio', { name: 'Primeiro plano' }).check()
    // Emptied at once, then the same sentence again.
    await expect(live(page)).toHaveText('')
    await expect(live(page)).toHaveText('2 correções para texto normal, AA.')
  })

  test('a link with the Alvo and the colour that changes opens the same Correção', async ({ page }) => {
    await page.goto('/?fg=000000&bg=808080&alvo=normal-aaa&muda=bg')
    const region = correctionRegion(page)
    await expect(region.getByRole('radio', { name: 'Fundo' })).toBeChecked()
    await expect(region.getByRole('combobox', { name: 'Alvo' })).toHaveValue('normal-aaa')
    await expect(region.getByRole('button', { name: /^Aplicar / })).toHaveCount(1)
    // The swatches show the pair as it would be: the same foreground, over the old and the new background.
    await expect(region.getByRole('img', { name: '#000000 sobre #808080' })).toBeVisible()
    await expect(region.getByRole('img', { name: /^#000000 sobre #(?!808080)[0-9A-F]{6}$/ })).toBeVisible()
  })
})

test.describe('the link', () => {
  test('opens the pair it carries', async ({ page }) => {
    await page.goto('/?fg=1f2937&bg=F2E8CF&utm_source=newsletter')
    await expect(foregroundField(page)).toHaveValue('#1F2937')
    await expect(page.getByRole('img', { name: 'Amostra: #1F2937 sobre #F2E8CF' })).toBeVisible()
    await expect(page.getByText('Exemplo: troque as cores para verificar as suas')).toBeHidden()
  })

  test('keeps a typed pair across a reload', async ({ page }) => {
    await page.goto('/')
    await foregroundField(page).fill('#3A5A40')
    await backgroundField(page).fill('#F2E8CF')
    await page.reload()
    await expect(page.getByRole('img', { name: 'Amostra: #3A5A40 sobre #F2E8CF' })).toBeVisible()
  })

  test('follows each valid pair in place, so Back does not step through keystrokes', async ({ page }) => {
    await page.goto('/')
    const before = await page.evaluate(() => history.length)
    for (const value of ['#1', '#1F', '#1F2', '#1F29', '#1F293', '#1F2937']) {
      await foregroundField(page).fill(value)
    }
    await expect(page).toHaveURL(/\?fg=1F2937&bg=FFFFFF$/)
    expect(await page.evaluate(() => history.length)).toBe(before)
  })

  test('missing both colours says so in the plural, with each field marked as missing', async ({ page }) => {
    await page.goto('/?fg=&bg=')
    await expect(page.getByText('O link tinha valores inválidos. Corrija os campos marcados.')).toBeVisible()
    await expect(page.getByText('Falta a cor. Use hex, por exemplo #1F2937.')).toHaveCount(2)
  })

  test('with an unreadable value opens with the field marked and says so', async ({ page }) => {
    await page.clock.install()
    await page.goto('/?fg=1F2937&bg=zzz')
    await expect(page.getByText('O link tinha um valor inválido. Corrija o campo marcado.')).toBeVisible()
    await expect(backgroundField(page)).toHaveValue('zzz')
    await expect(backgroundField(page)).toHaveAttribute('aria-invalid', 'true')
    await page.clock.runFor(500)
    await expect(page.locator('main > [aria-live="polite"]')).toContainText('O link tinha um valor inválido.')
    await expectNoAxeViolations(page)
  })
})

test.describe('Copiar link', () => {
  test('copies the link of the pair and confirms for a few seconds, again on every copy', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    // No fade: it runs on the real clock, and axe would measure the text half transparent.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.clock.install()
    await page.goto('/?fg=1F2937&bg=FFFFFF')
    const button = page.getByRole('button', { name: 'Copiar link' })
    const region = page.locator('.par-view__share [aria-live="polite"]')
    const confirmation = page.locator('.par-view__share-message')

    await button.click()
    await expect(region).toContainText('Link copiado')
    await expect(confirmation).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url())
    await expectNoAxeViolations(page)

    await page.clock.runFor(4500)
    await expect(confirmation).toBeHidden()

    await button.click()
    await expect(confirmation).toBeVisible()
  })

  test('on the untouched example copies the bare address, not what the link carried', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/?utm_source=newsletter')
    await page.getByRole('button', { name: 'Copiar link' }).click()
    await expect(page.getByText('Link copiado')).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(new URL('/', page.url()).href)
  })

  test('says what to do when the browser refuses the clipboard, and keeps saying it', async ({ page }) => {
    // No fade (it runs on the real clock), so "still visible" is checked on the spot.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.clock.install()
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: () => Promise.reject(new Error('denied')) },
      })
    })
    await page.goto('/')
    await page.getByRole('button', { name: 'Copiar link' }).click()
    const failure = page.getByText('Não deu para copiar. Copie o endereço da barra do navegador.')
    await expect(failure).toBeVisible()
    await page.clock.runFor(10_000)
    await expect(failure).toBeVisible()
  })

  // A live region that appears together with its text is often not read; this one is always there.
  test('has its live region in place before anything is copied', async ({ page }) => {
    await page.goto('/')
    const region = page.locator('.par-view__share [aria-live="polite"]')
    await expect(region).toBeAttached()
    expect(await region.evaluate((el) => getComputedStyle(el).visibility)).toBe('visible')
  })

  test('is disabled while there is no valid pair', async ({ page }) => {
    await page.goto('/')
    await foregroundField(page).fill('azul')
    await foregroundField(page).blur()
    await expect(page.getByRole('button', { name: 'Copiar link' })).toBeDisabled()
  })

  test('shows its confirmation without a transition when motion is reduced', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.getByRole('button', { name: 'Copiar link' }).click()
    const message = page.getByText('Link copiado')
    await expect(message).toBeVisible()
    expect(await message.evaluate((el) => getComputedStyle(el).transitionDuration)).toMatch(/^0s(, 0s)*$/)
  })
})

