/**
 * The Correção (flow F2, docs/specs/corrigir-par-de-cores.md), through the Par
 * view's state machine: open a pair by its link, read the Correção the view
 * would show. Seam 1 of the spec; the owner agreed no seam of its own.
 */
import { describe, expect, it } from 'vitest'
import { composite, contrastRatio, type Rgb, type Rgba } from '../contrast/contrast.ts'
import { colourAtLightness, LIGHTNESS_STEP, oklch } from '../contrast/correction.ts'
import { readHex, toHexWithAlpha } from '../contrast/hex.ts'
import { initialParState, parCorrection, parReducer, parResult, type ParState } from './par.ts'
import { linkSearch, parStateFromLink } from './link.ts'

const open = (fg: string, bg: string) => parStateFromLink(`?fg=${fg}&bg=${bg}`)
const correctionOf = (state: ParState) => {
  const correction = parCorrection(state)
  if (!correction) throw new Error(`No Correção in status ${state.status}`)
  return correction
}
const hex = (c: Rgb) => toHexWithAlpha({ ...c, a: 1 }).slice(1)
const grey = (v: number): Rgb => ({ r: v, g: v, b: v })
const rgb = (h: string): Rgb => ({ r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) })
/** What the browser judges: the foreground composited over the background. */
const judged = (fg: Rgba, bg: Rgb) => contrastRatio(fg.a < 1 ? composite(fg, bg) : fg, bg)
/** Degrees between two hues, 0–180. */
const turn = (a: number, b: number) => Math.abs(((b - a + 540) % 360) - 180)

/** A small deterministic generator, so the sweep is the same on every run. */
function* numbers(seed: number): Generator<number> {
  let s = seed
  for (;;) yield (s = (s * 1103515245 + 12345) % 2 ** 31) % 256
}
function pairs(count: number, seed: number): Array<[string, string]> {
  const n = numbers(seed)
  const next = () => n.next().value as number
  return Array.from({ length: count }, (_, i) => {
    const fg = hex({ r: next(), g: next(), b: next() })
    const bg = hex({ r: next(), g: next(), b: next() })
    // One pair in three has a transparent foreground, at an opacity from 50% to 100%.
    const alpha = i % 3 === 0 ? (128 + (next() % 127)).toString(16).toUpperCase() : ''
    return [fg + alpha, bg]
  })
}
/**
 * How many pairs the sweeps open. Pull requests run the default; the
 * scheduled workflow (.github/workflows/sweep.yml) sets CORRECTION_SWEEP to
 * run the full set. A setting that is not a positive whole number stops the
 * run, so a typo never passes as a full sweep of 120 pairs.
 */
const SWEEP = sweepSize(import.meta.env.CORRECTION_SWEEP, 120)

function sweepSize(setting: unknown, fallback: number): number {
  if (setting === undefined || setting === '') return fallback
  const size = Number(setting)
  if (!Number.isInteger(size) || size <= 0) throw new Error(`CORRECTION_SWEEP must be a positive whole number, not ${JSON.stringify(setting)}`)
  return size
}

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
    // #6A6A6A on white is 5.4:1: passes AA, fails AAA.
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
    expect(correction.options[0]!.lightness.before).toBeCloseTo(0.628, 3)
  })

  it('gives a saturated colour that would leave sRGB less chroma and the same hue', () => {
    // Pure red darker, at its own chroma, is outside sRGB.
    const correction = correctionOf(open('FF0000', 'FFFFFF'))
    const [before, after] = [oklch(rgb('FF0000')), oklch(correction.options[0]!.colour)]

    expect(after.c).toBeLessThan(before.c)
    expect(turn(before.h, after.h)).toBeLessThan(2)
  })

  it('keeps the chroma of a muted colour that stays inside sRGB', () => {
    const correction = correctionOf(open('7A8CA0', 'FFFFFF'))
    const [before, after] = [oklch(rgb('7A8CA0')), oklch(correction.options[0]!.colour)]
    expect(Math.abs(after.c - before.c)).toBeLessThan(0.005)
  })

  it('writes a corrected short hex with 6 digits and a transparent one with 8', () => {
    expect(toHexWithAlpha(correctionOf(open('888', 'FFF')).options[0]!.colour)).toMatch(/^#[0-9A-F]{6}$/)
    expect(toHexWithAlpha(correctionOf(open('6B7280B3', 'FFFFFF')).options[0]!.colour)).toMatch(/^#[0-9A-F]{6}B3$/)
  })

  it('says the Alvo is out of reach when no lightness of the foreground reaches it', () => {
    // At 20% opacity even black composites to #CCCCCC over white: 1.6:1.
    const correction = correctionOf(open('1F293733', 'FFFFFF'))
    expect(correction.status).toBe('alvo-inalcancavel')
    expect(correction.options).toEqual([])
  })

  // Independent oracle: for a neutral grey, changing lightness walks the 256 greys,
  // so the nearest Correção is the nearest grey that passes, found by brute force.
  it.each(pairs(Math.ceil(SWEEP / 4), 7).map(([, bg]) => [bg]))('on %s, a failing grey foreground moves to the nearest passing grey', (bgHex) => {
    const bg = rgb(bgHex)
    const passes = (w: number) => contrastRatio(grey(w), bg) >= 4.5
    const failing = [...Array(256).keys()].filter((w) => !passes(w))
    const v = failing[bg.g % failing.length]!
    const darker = [...Array(v).keys()].reverse().find(passes)
    const lighter = [...Array(255 - v).keys()].map((i) => v + 1 + i).find(passes)

    const options = correctionOf(open(hex(grey(v)), bgHex)).options
    const found = (direction: 'darker' | 'lighter') => options.find((o) => o.direction === direction)?.colour

    expect(found('darker') && hex(found('darker')!)).toBe(darker === undefined ? undefined : hex(grey(darker)))
    expect(found('lighter') && hex(found('lighter')!)).toBe(lighter === undefined ? undefined : hex(grey(lighter)))
  })

  it.each(pairs(SWEEP, 42))('for %s on %s, every Correção reaches the Alvo, keeps hue and opacity, and is the nearest', (fgHex, bgHex) => {
    const correction = correctionOf(open(fgHex, bgHex))
    const bg = rgb(bgHex)
    const original = correction.before.colour
    const minimum = correction.alvo.criterion.minimum

    for (const option of correction.options) {
      // Reaches the Alvo by the exact ratio, judged as the browser shows it.
      expect(judged(option.colour, bg)).toBeGreaterThanOrEqual(minimum)
      expect(option.colour.a).toBe(original.a)
      // Keeps the hue, within what 8-bit rounding allows at that chroma (none at zero chroma).
      const [before, after] = [oklch(original), oklch(option.colour)]
      const chroma = Math.min(before.c, after.c)
      if (chroma > 0.01) expect(turn(before.h, after.h)).toBeLessThan(1 + (Math.asin(Math.min(1, 0.004 / chroma)) * 180) / Math.PI)
      // The spec's "one lightness step closer to the original no longer reaches it".
      const sign = option.direction === 'darker' ? -1 : 1
      expect(judged(colourAtLightness(original, option.target - sign * LIGHTNESS_STEP), bg)).toBeLessThan(minimum)
    }
    const changes = correction.options.map((o) => Math.abs(o.lightness.after - o.lightness.before))
    expect(changes).toEqual([...changes].sort((a, b) => a - b))
  })

  // AGENTS.md rule 25: the search ends and never throws, whatever the pair.
  it.each(['?fg=000000&bg=000000', '?fg=FFFFFF&bg=FFFFFF', '?fg=00000001&bg=FFFFFF', '?fg=FF00FF00&bg=00FF00', '?fg=0000FF&bg=000080'])(
    'never throws or hangs on an extreme pair (%s)',
    (search) => {
      expect(() => parCorrection(parStateFromLink(search))).not.toThrow()
    },
  )
})

describe('Applying a Correção and undoing it', () => {
  const apply = (state: ParState, direction: 'darker' | 'lighter') => parReducer(state, { type: 'apply', direction })
  const undo = (state: ParState) => parReducer(state, { type: 'undo' })
  const edit = (state: ParState, text: string) => parReducer(state, { type: 'edit', field: 'foreground', text })

  it('writes the Correção in the field, ends the Exemplo and puts the new pair in the link', () => {
    const applied = apply(initialParState(), 'darker')

    expect(applied.text.foreground).toBe('#767676')
    expect(applied.status).toBe('pronto')
    expect(parResult(applied)!.ratioText).toBe('4,54')
    expect(linkSearch(applied)).toBe('?fg=767676&bg=FFFFFF')
    expect(correctionOf(applied).status).toBe('passa-no-alvo')
  })

  it('undoes to the text, result and link from before, and offers the same Correção again', () => {
    const typed = edit(open('1F2937', 'FFFFFF'), '777777')
    const undone = undo(apply(typed, 'darker'))

    expect(undone.text.foreground).toBe('777777')
    expect(parResult(undone)!.ratioText).toBe(parResult(typed)!.ratioText)
    expect(linkSearch(undone)).toBe(linkSearch(typed))
    expect(correctionOf(undone).options.map((o) => o.direction)).toEqual(['darker'])
    expect(undone.undo).toBeNull()
  })

  it('undoes from the Exemplo to its pair in the link, not to the bare example', () => {
    const undone = undo(apply(initialParState(), 'darker'))
    expect(undone.text.foreground).toBe('#808080')
    expect(linkSearch(undone)).toBe('?fg=808080&bg=FFFFFF')
  })

  it('keeps the transparency in the field, as 8 digits', () => {
    expect(apply(open('6B7280B3', 'FFFFFF'), 'darker').text.foreground).toMatch(/^#[0-9A-F]{6}B3$/)
  })

  it('offers Desfazer until the pair changes again, but not across leaving a field', () => {
    const applied = apply(initialParState(), 'darker')

    expect(applied.undo).not.toBeNull()
    expect(parReducer(applied, { type: 'leave', field: 'foreground' }).undo).not.toBeNull()
    expect(edit(applied, '#767677').undo).toBeNull()
    expect(parReducer(applied, { type: 'invert' }).undo).toBeNull()
  })

  it('makes applying another Correção the one Desfazer restores', () => {
    const first = apply(open('757575', '757575'), 'darker')
    const second = apply(edit(first, '#757575'), 'lighter')
    expect(undo(second).text.foreground).toBe('#757575')
  })

  it('changes nothing when there is no such Correção or nothing to undo', () => {
    const passing = open('1F2937', 'FFFFFF')
    expect(apply(passing, 'darker')).toBe(passing)
    expect(undo(passing)).toBe(passing)
  })
})

describe('Choosing the Alvo and the colour that changes', () => {
  const choose = (state: ParState, use: 'normal' | 'large' | 'graphic', level: 'aa' | 'aaa') =>
    parReducer(state, { type: 'choose-alvo', use, level })
  const changing = (state: ParState, field: 'foreground' | 'background') => parReducer(state, { type: 'choose-changing', field })
  const edit = (state: ParState, field: 'foreground' | 'background', text: string) => parReducer(state, { type: 'edit', field, text })

  it('corrects the background instead, keeping the foreground', () => {
    // Grey #808080 on white: no background reaches 4.5:1 by lightening; black does by darkening.
    const correction = correctionOf(changing(initialParState(), 'background'))

    expect(correction.field).toBe('background')
    expect(correction.options.map((o) => o.direction)).toEqual(['darker'])
    for (const option of correction.options) expect(contrastRatio(rgb('808080'), option.colour)).toBeGreaterThanOrEqual(4.5)
  })

  it('reaches the chosen Alvo, and keeps it when the pair changes', () => {
    const chosen = choose(open('777777', 'FFFFFF'), 'normal', 'aaa')
    expect(correctionOf(chosen).alvo).toMatchObject({ use: 'normal', level: 'aaa', criterion: { id: '1.4.6', minimum: 7 } })
    for (const option of correctionOf(chosen).options) expect(judged(option.colour, rgb('FFFFFF'))).toBeGreaterThanOrEqual(7)

    expect(correctionOf(edit(chosen, 'foreground', '#1F2937')).alvo).toMatchObject({ use: 'normal', level: 'aaa' })
  })

  it('offers the other colour when the chosen one cannot reach the Alvo', () => {
    // #000000 on #808080 is 5.3:1. No foreground reaches 7:1 on that grey (white is 3.9:1); a lighter background does.
    const fromForeground = correctionOf(choose(open('000000', '808080'), 'normal', 'aaa'))
    expect(fromForeground).toMatchObject({ status: 'alvo-inalcancavel', field: 'foreground', offer: 'background' })

    const fromBackground = correctionOf(changing(choose(open('808080', '000000'), 'normal', 'aaa'), 'background'))
    expect(fromBackground).toMatchObject({ status: 'alvo-inalcancavel', field: 'background', offer: 'foreground' })
  })

  it('makes no offer when neither colour alone can reach the Alvo', () => {
    // A mid grey reaches 7:1 against neither black (4.7:1) nor white (4.5:1).
    const correction = correctionOf(choose(open('777777', '777777'), 'normal', 'aaa'))
    expect(correction).toMatchObject({ status: 'alvo-inalcancavel', offer: null })
  })

  it('applies a background Correção to the background field', () => {
    const applied = parReducer(changing(initialParState(), 'background'), { type: 'apply', direction: 'darker' })
    expect(applied.text.foreground).toBe('#808080')
    expect(parResult(applied)!.uses.find((u) => u.use === 'normal')!.aa.passes).toBe(true)
    expect(applied.text.background).toMatch(/^#[0-9A-F]{6}$/)
  })

  it('keeps Desfazer when the Alvo or the colour that changes is chosen', () => {
    const applied = parReducer(initialParState(), { type: 'apply', direction: 'darker' })
    expect(changing(choose(applied, 'large', 'aa'), 'background').undo).not.toBeNull()
  })

  it('ignores an Alvo that does not exist', () => {
    const state = open('777777', 'FFFFFF')
    expect(choose(state, 'graphic', 'aaa')).toBe(state)
  })

  describe('in the link', () => {
    it('carries the Alvo and the colour that changes only when they differ from the default', () => {
      const state = open('777777', 'FFFFFF')
      expect(linkSearch(state)).toBe('?fg=777777&bg=FFFFFF')
      expect(linkSearch(choose(state, 'normal', 'aa'))).toBe('?fg=777777&bg=FFFFFF')

      const chosen = changing(choose(state, 'normal', 'aaa'), 'background')
      const reopened = parStateFromLink(linkSearch(chosen)!)
      expect(parCorrection(reopened)).toEqual(parCorrection(chosen))
    })

    it('falls back to the default for an unreadable Alvo or colour, with no notice', () => {
      const opened = parStateFromLink('?fg=777777&bg=FFFFFF&alvo=enorme&muda=meio')
      expect(opened.linkNotice).toBe(false)
      expect(correctionOf(opened)).toMatchObject({ field: 'foreground', alvo: { use: 'normal', level: 'aa' } })
    })
  })

  // Under a transparent foreground, each background tried is judged with the foreground composited over it.
  it.each(pairs(Math.ceil(SWEEP / 3), 1234))('for %s on %s, every background Correção reaches the Alvo and is the nearest', (fgHex, bgHex) => {
    const correction = correctionOf(changing(open(fgHex, bgHex), 'background'))
    const fg = readHex(fgHex)!
    const original = correction.before.colour
    const minimum = correction.alvo.criterion.minimum
    const judgedOn = (bg: Rgb) => judged(fg, bg)

    for (const option of correction.options) {
      expect(judgedOn(option.colour)).toBeGreaterThanOrEqual(minimum)
      expect(option.colour.a).toBe(1)
      const sign = option.direction === 'darker' ? -1 : 1
      expect(judgedOn(colourAtLightness(original, option.target - sign * LIGHTNESS_STEP))).toBeLessThan(minimum)
    }
  })
})
