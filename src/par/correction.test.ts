/**
 * The Correção (flow F2, docs/specs/corrigir-par-de-cores.md), through the Par
 * view's state machine: open a pair by its link, read the Correção the view
 * would show. Seam 1 of the spec; the owner agreed no seam of its own.
 */
import { describe, expect, it } from 'vitest'
import { composite, contrastRatio, type Rgb } from '../contrast/contrast.ts'
import { colourAtLightness, LIGHTNESS_STEP, oklch } from '../contrast/correction.ts'
import { initialParState, parCorrection, parReducer, type ParState } from './par.ts'
import { parStateFromLink } from './link.ts'

const open = (fg: string, bg: string) => parStateFromLink(`?fg=${fg}&bg=${bg}`)
const correctionOf = (state: ParState) => {
  const correction = parCorrection(state)
  if (!correction) throw new Error(`No Correção in status ${state.status}`)
  return correction
}
const hex = ({ r, g, b }: Rgb) => [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase()
const grey = (v: number): Rgb => ({ r: v, g: v, b: v })
const rgb = (h: string): Rgb => ({ r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) })
/** What the browser judges: the foreground composited over the background. */
const judged = (fg: Rgb & { a: number }, bg: Rgb) => contrastRatio(fg.a < 1 ? composite(fg, bg) : fg, bg)

/** A small deterministic generator, so the sweep is the same on every run. */
function* colours(count: number, seed: number): Generator<Rgb> {
  let s = seed
  const next = () => ((s = (s * 1103515245 + 12345) % 2 ** 31), s % 256)
  for (let i = 0; i < count; i++) yield { r: next(), g: next(), b: next() }
}
/** Pull requests run this many pairs; a scheduled job will run more (#30). */
const SWEEP = 120

describe('Correção of the foreground for the default Alvo', () => {
  it('in the Exemplo, offers only the darker grey #767676, the nearest that reaches 4.5:1', () => {
    // #767676 on white is 4.54:1 and #777777 is 4.47:1: reference values the spec cites.
    const correction = correctionOf(initialParState())

    expect(correction.status).toBe('com-correcao')
    expect(correction.alvo).toMatchObject({ use: 'normal', level: 'aa', criterion: { id: '1.4.3', minimum: 4.5 } })
    expect(correction.options.map((o) => [o.direction, hex(o.colour)])).toEqual([['darker', '767676']])
  })

  it('moves a pair just under the Alvo by the smallest step that reaches it', () => {
    // #777777 on white is 4.47:1; the next darker grey, #767676, is 4.54:1.
    const correction = correctionOf(open('777777', 'FFFFFF'))
    expect(correction.options.map((o) => hex(o.colour))).toEqual(['767676'])
  })

  it('says Passa no Alvo, with no option, when the pair already reaches it', () => {
    const correction = correctionOf(open('1F2937', 'FFFFFF'))
    expect(correction.status).toBe('passa-no-alvo')
    expect(correction.options).toEqual([])
  })

  it('keeps normal text AA as the Alvo when no AA criterion fails, even if an AAA one does', () => {
    // #595959 on white is 7.0:1 → passes everything; #6A6A6A is 5.4:1 → passes AA, fails AAA.
    const correction = correctionOf(open('6A6A6A', 'FFFFFF'))
    expect(correction.alvo).toMatchObject({ use: 'normal', level: 'aa' })
    expect(correction.status).toBe('passa-no-alvo')
  })

  it('has no Correção while there is no result', () => {
    expect(parCorrection(open('zzz', 'FFFFFF'))).toBeNull()
    expect(parCorrection(open('1F2937', 'FFFFFF80'))).toBeNull()
  })

  it('offers both directions, nearest first, for two equal colours', () => {
    const correction = correctionOf(open('757575', '757575'))
    const change = (o: (typeof correction.options)[number]) => Math.abs(o.lightness.after - o.lightness.before)

    expect(correction.options.map((o) => o.direction).sort()).toEqual(['darker', 'lighter'])
    expect(change(correction.options[0]!)).toBeLessThanOrEqual(change(correction.options[1]!))
  })

  it('reports lightness on the OKLCH scale', () => {
    // CSS Color 4 / OKLab reference: #FF0000 is oklch(62.8% 0.2577 29.23).
    const correction = correctionOf(open('FF0000', 'FFFFFF'))
    expect(correction.before.lightness).toBeCloseTo(0.628, 3)
  })

  it('keeps the transparency of a transparent foreground and judges the composited colour', () => {
    const correction = correctionOf(open('6B7280B3', 'FFFFFF'))
    const white = grey(255)

    expect(correction.options.length).toBeGreaterThan(0)
    for (const option of correction.options) {
      expect(option.colour.a).toBe(0xb3 / 255)
      expect(judged(option.colour, white)).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('says the Alvo is out of reach when no lightness of the foreground reaches it', () => {
    // At 20% opacity even black composites to #CCCCCC over white: 1.6:1.
    const correction = correctionOf(open('1F293733', 'FFFFFF'))
    expect(correction.status).toBe('alvo-inalcancavel')
    expect(correction.options).toEqual([])
  })

  // Independent oracle: for a neutral grey, changing lightness walks the 256 greys,
  // so the nearest Correção is the nearest grey that passes, found by brute force.
  it.each([...colours(SWEEP / 4, 7)].map((bg) => [hex(bg)]))('on %s, a grey foreground moves to the nearest passing grey', (bgHex) => {
    const bg = rgb(bgHex)
    const v = (bg.r * 7 + 31) % 256
    const passes = (w: number) => contrastRatio(grey(w), bg) >= 4.5
    if (passes(v)) return
    const darker = [...Array(v).keys()].reverse().find(passes)
    const lighter = [...Array(255 - v).keys()].map((i) => v + 1 + i).find(passes)

    const options = correctionOf(open(hex(grey(v)), bgHex)).options
    const found = (direction: 'darker' | 'lighter') => options.find((o) => o.direction === direction)?.colour

    expect(found('darker') && hex(found('darker')!)).toBe(darker === undefined ? undefined : hex(grey(darker)))
    expect(found('lighter') && hex(found('lighter')!)).toBe(lighter === undefined ? undefined : hex(grey(lighter)))
  })

  it.each([...colours(SWEEP, 42)].map((fg, i) => [hex(fg), hex([...colours(SWEEP, 99)][i]!)]))(
    'for %s on %s, every Correção reaches the Alvo, keeps its hue, and is the nearest',
    (fgHex, bgHex) => {
      const correction = correctionOf(open(fgHex, bgHex))
      const bg = rgb(bgHex)
      const original = correction.before

      for (const option of correction.options) {
        // Reaches the Alvo by the exact ratio.
        expect(contrastRatio(option.colour, bg)).toBeGreaterThanOrEqual(correction.alvo.criterion.minimum)
        // Keeps the hue where there is chroma left to carry one (8-bit rounding blurs very dull colours).
        const [before, after] = [oklch(original.colour), oklch(option.colour)]
        if (before.c > 0.04 && after.c > 0.04) {
          const turn = Math.abs(((after.h - before.h + 540) % 360) - 180)
          expect(turn).toBeLessThan(4)
        }
        // One lightness step closer to the original no longer reaches it.
        const sign = option.direction === 'darker' ? -1 : 1
        const closer = colourAtLightness(original.colour, option.lightness.after - sign * LIGHTNESS_STEP)
        expect(contrastRatio(closer, bg)).toBeLessThan(correction.alvo.criterion.minimum)
      }
      const changes = correction.options.map((o) => Math.abs(o.lightness.after - o.lightness.before))
      expect(changes).toEqual([...changes].sort((a, b) => a - b))
    },
  )

  // AGENTS.md rule 25: the search ends and never throws, whatever the pair.
  it.each(['?fg=000000&bg=000000', '?fg=FFFFFF&bg=FFFFFF', '?fg=00000001&bg=FFFFFF', '?fg=FF00FF00&bg=00FF00', '?fg=0000FF&bg=000080'])(
    'never throws or hangs on an extreme pair (%s)',
    (search) => {
      expect(() => parCorrection(parStateFromLink(search))).not.toThrow()
    },
  )

  it('keeps showing the Correção of the edited pair', () => {
    const state = parReducer(initialParState(), { type: 'edit', field: 'foreground', text: '#000000' })
    expect(correctionOf(state).status).toBe('passa-no-alvo')
  })
})
