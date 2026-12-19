import { describe, expect, it } from 'vitest'
import type { Use } from '../contrast/criteria.ts'
import { initialParState, parReducer, parResult, type Field, type ParEvent, type ParState } from './par.ts'

const run = (...events: ParEvent[]): ParState => events.reduce(parReducer, initialParState())
const edit = (field: Field, text: string): ParEvent => ({ type: 'edit', field, text })
/** The result of a state that must have one. */
const resultOf = (state: ParState) => {
  const result = parResult(state)
  if (!result) throw new Error(`No result in status ${state.status}`)
  return result
}
const paste = (field: Field, text: string): ParEvent => ({ type: 'edit', field, text, commit: true })
const leave = (field: Field): ParEvent => ({ type: 'commit', field })
const verdictOf = (state: ParState, use: Use, level: 'aa' | 'aaa') =>
  resultOf(state).uses.find((u) => u.use === use)?.[level]

// Ratios are reference values from the WCAG 2.2 contrast formula, as the spec states them.
describe('Par view', () => {
  it('opens as the example, already evaluated, with no change to announce', () => {
    const state = initialParState()
    const result = resultOf(state)

    expect(state.status).toBe('exemplo')
    expect(result.ratioText).toBe('3,94')
    expect(result.passed).toBe(2)
    expect(result.total).toBe(5)
    expect(state.lastChange).toBeNull()
  })

  it('becomes Pronto at the first change, and records which change it was', () => {
    expect(run(edit('foreground', '#000000'))).toMatchObject({ status: 'pronto', lastChange: 'edit' })
    expect(run({ type: 'invert' })).toMatchObject({ status: 'pronto', lastChange: 'invert' })
  })

  it.each(['#000', '000', '  #000000  ', '000000', '#000000FF', '#000F'])(
    'reads %j as black, whatever the hex form',
    (text) => {
      expect(resultOf(run(edit('foreground', text))).ratioText).toBe('21,00')
    },
  )

  it('keeps the last result while a field holds something that is not yet a colour', () => {
    const before = resultOf(run(edit('foreground', '#000000')))
    const after = run(edit('foreground', '#000000'), edit('background', '#FF'))

    expect(after.text.background).toBe('#FF')
    expect(resultOf(after)).toEqual(before)
  })

  it('judges the 4.5 boundary on the exact ratio and shows it truncated', () => {
    // #6C7B67 on white is 4.4999996:1: rounding before judging would pass it.
    const hairUnder = run(edit('foreground', '#6C7B67'))
    const justUnder = run(edit('foreground', '#777777'))
    const justOver = run(edit('foreground', '#767676'))

    expect(resultOf(hairUnder).ratioText).toBe('4,49')
    expect(verdictOf(hairUnder, 'normal', 'aa')?.passes).toBe(false)
    expect(resultOf(justUnder).ratioText).toBe('4,47')
    expect(verdictOf(justUnder, 'normal', 'aa')?.passes).toBe(false)
    expect(resultOf(justOver).ratioText).toBe('4,54')
    expect(verdictOf(justOver, 'normal', 'aa')?.passes).toBe(true)
  })

  it('gives two equal colours 1:1, failing every criterion', () => {
    const result = resultOf(run(edit('foreground', '#FFFFFF')))
    expect(result.ratioText).toBe('1,00')
    expect(result.passed).toBe(0)
  })

  it('inverting swaps the two fields as typed', () => {
    const state = run(edit('foreground', '#123'), edit('background', 'abc'), { type: 'invert' })
    expect(state.text).toEqual({ foreground: 'abc', background: '#123' })
    expect(state.pair.foreground).toEqual({ r: 0xaa, g: 0xbb, b: 0xcc })
  })

  it('inverting with a field not yet a colour swaps the kept pair too', () => {
    const before = run(edit('background', '#777777'), edit('foreground', '#12'))
    const after = parReducer(before, { type: 'invert' })
    expect(after.pair).toEqual({ foreground: before.pair.background, background: before.pair.foreground })
  })

  describe('values that are not a colour', () => {
    it('show no error while being typed, only when the field is left', () => {
      const typing = run(edit('background', 'azul'))
      expect(typing.status).toBe('pronto')
      expect(typing.errors.background).toBeNull()

      const left = parReducer(typing, leave('background'))
      expect(left.status).toBe('invalido')
      expect(left.errors.background).toBe('not-a-colour')
      expect(parResult(left)).toBeNull()
      expect(left.noResultField).toBe('background')
    })

    it('show the error at once when pasted', () => {
      const state = run(paste('foreground', 'rgb(0 0 0)'))
      expect(state.status).toBe('invalido')
      expect(state.errors.foreground).toBe('not-a-colour')
      expect(state.noResultField).toBe('foreground')
    })

    it.each([
      ['rgb()', 'rgb(0,0,0)'],
      ['hsl()', 'hsl(0 0% 0%)'],
      ['oklch()', 'oklch(0 0 0)'],
      ['a colour name', 'black'],
      ['a short hex', '#12'],
      ['non-hex digits', '#GGGGGG'],
      ['a 10 000-character paste', 'x'.repeat(10_000)],
    ])('treat %s as not a colour in this slice', (_label, text) => {
      const state = run(paste('foreground', text))
      expect(state.errors.foreground).toBe('not-a-colour')
      expect(state.text.foreground).toBe(text)
    })

    it('clear the error and bring the result back once corrected', () => {
      const state = run(paste('background', '#12'), edit('background', '#000'))
      expect(state.status).toBe('pronto')
      expect(state.errors.background).toBeNull()
      expect(resultOf(state).ratioText).toBe('5,31')
    })

    it('point the missing result at the foreground first when both fields are wrong', () => {
      expect(run(paste('background', 'x'), paste('foreground', 'y')).noResultField).toBe('foreground')
    })

    it('keep their error with their text when the colours are inverted', () => {
      const state = run(paste('foreground', '#12'), { type: 'invert' })
      expect(state.text).toEqual({ foreground: '#FFFFFF', background: '#12' })
      expect(state.errors).toEqual({ foreground: null, background: 'not-a-colour' })
      expect(state.status).toBe('invalido')
    })
  })

  describe('transparency', () => {
    it('composites a transparent foreground over the background before judging', () => {
      // #000000 at 50% (0x80) over white is #7F7F7F.
      const state = run(edit('foreground', '#00000080'))
      const result = resultOf(state)
      expect(result.composited).toEqual({ r: 0x7f, g: 0x7f, b: 0x7f })
      expect(result.ratioText).toBe(resultOf(run(edit('foreground', '#7F7F7F'))).ratioText)
    })

    it('refuses a transparent background once the field is left, with no result', () => {
      const state = run(edit('background', '#FFFFFF80'), leave('background'))
      expect(state.status).toBe('fundo-transparente')
      expect(state.errors.background).toBe('transparent-background')
      expect(parResult(state)).toBeNull()
      expect(state.noResultField).toBe('background')
    })
  })

  // AGENTS.md rule 25: whatever lands in a field, the reducer and the result never throw.
  it('survives any text and any sequence of edits, pastes, leaves and inverts', () => {
    let seed = 7
    const random = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31
    const alphabet = [...'#0123456789abcdefABCDEFxyz ()%,.-+\u0000\u202e🎨']
    const texts = Array.from({ length: 500 }, () =>
      Array.from({ length: Math.floor(random() * 12) }, () => alphabet[Math.floor(random() * alphabet.length)]).join(''),
    )
    texts.push('#'.repeat(200_000), ` ${'f'.repeat(200_000)} `)
    let state = initialParState()
    for (const [i, text] of texts.entries()) {
      const field: Field = i % 2 ? 'foreground' : 'background'
      const roll = random()
      const event: ParEvent =
        roll < 0.5 ? edit(field, text) : roll < 0.7 ? paste(field, text) : roll < 0.9 ? leave(field) : { type: 'invert' }
      state = parReducer(state, event)
      expect(() => parResult(state)).not.toThrow()
    }
  })
})
