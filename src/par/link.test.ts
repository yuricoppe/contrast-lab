import { describe, expect, it } from 'vitest'
import { linkSearch, parStateFromLink } from './link.ts'
import { initialParState, parReducer, parResult, type ParEvent, type ParState } from './par.ts'

const run = (...events: ParEvent[]): ParState => events.reduce(parReducer, initialParState())
const edit = (field: 'foreground' | 'background', text: string): ParEvent => ({ type: 'edit', field, text })

describe('Par link', () => {
  it('reopens exactly the pair it was made from', () => {
    const shared = run(edit('foreground', ' #1f2937 '), edit('background', 'fff'))
    const reopened = parStateFromLink(linkSearch(shared) ?? '')

    expect(reopened.status).toBe('pronto')
    expect(reopened.pair).toEqual(shared.pair)
    expect(parResult(reopened)).toEqual(parResult(shared))
  })

  it('writes readable, normalised hex', () => {
    const state = run(edit('foreground', ' #1f2937 '), edit('background', 'fff'))
    expect(linkSearch(state)).toBe('?fg=1F2937&bg=FFFFFF')
  })

  it('keeps a transparent foreground transparent, so the reopened result is the same', () => {
    const shared = run(edit('foreground', '#00000080'))
    expect(linkSearch(shared)).toBe('?fg=00000080&bg=FFFFFF')
    expect(parResult(parStateFromLink(linkSearch(shared) ?? ''))).toEqual(parResult(shared))
  })

  it('has nothing to share while there is no result', () => {
    const state = run({ type: 'edit', field: 'background', text: '#12', commit: true })
    expect(linkSearch(state)).toBeNull()
  })

  it('opens the example when the link carries no pair, ignoring unknown parameters', () => {
    expect(parStateFromLink('').status).toBe('exemplo')
    expect(parStateFromLink('?utm_source=x&theme=dark').status).toBe('exemplo')
  })

  it('opens a link with an unreadable value with what could be read, the field marked and a notice', () => {
    const state = parStateFromLink('?fg=1F2937&bg=zzz&utm_source=x')

    expect(state.text).toEqual({ foreground: '1F2937', background: 'zzz' })
    expect(state.status).toBe('invalido')
    expect(state.errors.background).toBe('not-a-colour')
    expect(state.errors.foreground).toBeNull()
    expect(state.linkNotice).toBe(true)
  })

  it('treats a colour missing from a link that has the other one as unreadable', () => {
    const state = parStateFromLink('?fg=1F2937')
    expect(state.errors.background).toBe('not-a-colour')
    expect(state.linkNotice).toBe(true)
  })

  it('drops the link notice once the marked field is corrected', () => {
    const opened = parStateFromLink('?fg=1F2937&bg=zzz')
    const corrected = parReducer(opened, edit('background', '#FFFFFF'))
    expect(corrected.linkNotice).toBe(false)
    expect(corrected.status).toBe('pronto')
  })

  // AGENTS.md rule 25: a link is untrusted input.
  it.each(['?fg=%E0%A4%A&bg=%', '?fg=' + 'f'.repeat(100_000), '?fg=1F2937&fg=000000&bg=FFF', '?=&&&==', '??fg=000'])(
    'never throws on a hostile link (%#)',
    (search) => {
      expect(() => parResult(parStateFromLink(search))).not.toThrow()
    },
  )
})
