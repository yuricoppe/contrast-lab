import { describe, expect, it } from 'vitest'
import { initialParState, parReducer, parResult, type ParEvent, type ParState } from './par.ts'

const run = (...events: ParEvent[]): ParState => events.reduce(parReducer, initialParState())
const edit = (field: 'foreground' | 'background', text: string): ParEvent => ({ type: 'edit', field, text })
const verdictOf = (state: ParState, use: 'normal' | 'large' | 'graphic', level: 'aa' | 'aaa') =>
  parResult(state).uses.find((u) => u.use === use)?.[level]

// Ratios are reference values from the WCAG 2.2 contrast formula, as the spec states them.
describe('Par view', () => {
  it('opens with the example pair, marked as an example and already evaluated', () => {
    const state = initialParState()
    const result = parResult(state)

    expect(state.isExample).toBe(true)
    expect(state.text).toEqual({ foreground: '#808080', background: '#FFFFFF' })
    expect(result.ratioText).toBe('3,94')
    expect(result.passed).toBe(2)
    expect(result.total).toBe(5)
  })

  it('stops being the example at the first change', () => {
    expect(run(edit('foreground', '#000000')).isExample).toBe(false)
    expect(run({ type: 'invert' }).isExample).toBe(false)
  })

  it.each(['#000', '000', '  #000000  ', '000000', '#000000FF', '#000F'])(
    'reads %j as black, whatever the hex form',
    (text) => {
      expect(parResult(run(edit('foreground', text))).ratioText).toBe('21,00')
    },
  )

  it('keeps the last result while a field holds something that is not yet a colour', () => {
    const before = parResult(run(edit('foreground', '#000000')))
    const after = run(edit('foreground', '#000000'), edit('background', '#FF'))

    expect(after.text.background).toBe('#FF')
    expect(parResult(after)).toEqual(before)
  })

  it('judges the 4.5 boundary on the exact ratio and shows it truncated', () => {
    const justUnder = run(edit('foreground', '#777777'))
    const justOver = run(edit('foreground', '#767676'))

    expect(parResult(justUnder).ratioText).toBe('4,47')
    expect(verdictOf(justUnder, 'normal', 'aa')?.passes).toBe(false)
    expect(parResult(justOver).ratioText).toBe('4,54')
    expect(verdictOf(justOver, 'normal', 'aa')?.passes).toBe(true)
  })

  it('gives two equal colours 1:1, failing every criterion', () => {
    const result = parResult(run(edit('foreground', '#FFFFFF')))
    expect(result.ratioText).toBe('1,00')
    expect(result.passed).toBe(0)
  })

  it('has no AAA level for graphic elements', () => {
    expect(verdictOf(initialParState(), 'graphic', 'aaa')).toBeNull()
  })

  it('inverting swaps the two fields as typed', () => {
    const state = run(edit('foreground', '#123'), edit('background', 'abc'), { type: 'invert' })
    expect(state.text).toEqual({ foreground: 'abc', background: '#123' })
    expect(parResult(state).pair.foreground).toEqual({ r: 0xaa, g: 0xbb, b: 0xcc })
  })

  // AGENTS.md rule 25: whatever lands in a field, the view keeps a result and never throws.
  it('survives any text in either field', () => {
    let seed = 7
    const random = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31)
    const alphabet = [...'#0123456789abcdefABCDEFxyz ()%,.-+\u0000\u202e🎨']
    const budget = process.env.SWEEP === 'full' ? 20_000 : 500
    let state = initialParState()
    for (let i = 0; i < budget; i++) {
      const length = Math.floor(random() * 12)
      const text = Array.from({ length }, () => alphabet[Math.floor(random() * alphabet.length)]).join('')
      state = parReducer(state, edit(random() < 0.5 ? 'foreground' : 'background', text))
      expect(() => parResult(state)).not.toThrow()
    }
  })
})
