import { describe, expect, it } from 'vitest'
import { linkSearch, parStateFromLink } from './link.ts'
import { initialParState, parCorrection, parReducer, parResult, type Field, type ParEvent, type ParState } from './par.ts'

const run = (...events: ParEvent[]): ParState => events.reduce(parReducer, initialParState())
const edit = (field: Field, text: string): ParEvent => ({ type: 'edit', field, text })
const paste = (field: Field, text: string): ParEvent => ({ type: 'edit', field, text, commit: true })
const reopen = (state: ParState) => parStateFromLink(linkSearch(state) ?? '')

describe('Par link', () => {
  it('reopens exactly the pair it was made from', () => {
    const shared = run(edit('foreground', ' #1f2937 '), edit('background', 'fff'))
    const reopened = reopen(shared)

    expect(reopened.status).toBe('pronto')
    expect(reopened.pair).toEqual(shared.pair)
    expect(parResult(reopened)).toEqual(parResult(shared))
  })

  // The parameter names are a contract: links already shared must keep opening.
  it('names the colours fg and bg, the same for every spelling of a colour', () => {
    const a = linkSearch(run(edit('foreground', ' #1f2937 '), edit('background', 'fff')))
    const b = linkSearch(run(edit('foreground', '1F2937'), edit('background', '#FFFFFF')))
    expect(a).toBe(b)
    expect(new URLSearchParams(a ?? '').get('fg')).not.toBeNull()
    expect(new URLSearchParams(a ?? '').get('bg')).not.toBeNull()
  })

  it('keeps a transparent foreground transparent, so the reopened result is the same', () => {
    const shared = run(edit('foreground', '#00000080'))
    expect(parResult(reopen(shared))).toEqual(parResult(shared))
  })

  it('always describes the result on screen, even while a field is still being typed', () => {
    // The background stays black on screen while "#FFF8" (a transparent value) is being typed.
    const typing = run(edit('foreground', '#FFFFFF'), edit('background', '#000000'), edit('background', '#FFF8'))
    expect(parResult(reopen(typing))).toEqual(parResult(typing))
  })

  it('has no link for the untouched example, so its address stays bare', () => {
    expect(linkSearch(initialParState())).toBeNull()
  })

  it('opens the example when the link carries no pair, whatever else it carries', () => {
    expect(parStateFromLink('?utm_source=x&theme=dark').status).toBe('exemplo')
  })

  it('opens a link with an unreadable value with what could be read, the field marked and a notice', () => {
    const state = parStateFromLink('?fg=1f2937&bg=zzz&utm_source=x')

    expect(state.text).toEqual({ foreground: '#1F2937', background: 'zzz' })
    expect(state.status).toBe('invalido')
    expect(state.errors.background).toBe('not-a-colour')
    expect(state.errors.foreground).toBeNull()
    expect(state.linkNotice).toBe(true)
  })

  it('marks a colour missing from a link that has the other one as missing', () => {
    const state = parStateFromLink('?fg=1F2937')
    expect(state.errors.background).toBe('empty')
    expect(state.linkNotice).toBe(true)
  })

  it('keeps the link notice while a field still shows an error, and drops it once none does', () => {
    const opened = parStateFromLink('?fg=1F2937&bg=FFFFFF80')
    expect(opened.status).toBe('fundo-transparente')

    const otherFieldVisited = parReducer(opened, { type: 'leave', field: 'foreground' })
    expect(otherFieldVisited.linkNotice).toBe(true)
    const otherFieldEdited = parReducer(opened, paste('foreground', '#000000'))
    expect(otherFieldEdited.linkNotice).toBe(true)

    const corrected = parReducer(opened, paste('background', '#FFFFFF'))
    expect(corrected.linkNotice).toBe(false)
  })

  // AGENTS.md rule 25: a link is untrusted input.
  it.each([
    '?fg=%E0%A4%A&bg=%',
    '?fg=' + 'f'.repeat(100_000),
    '?fg=1F2937&fg=000000&bg=FFF',
    '?=&&&==',
    '??fg=000',
    '?fg=777&bg=777&alvo=graphic-aaa&muda=bg&alvo=normal-aaa',
    '?alvo=' + 'x'.repeat(100_000) + '&muda=__proto__',
    '?fg=00000001&bg=FFF&alvo=normal-aaa&muda=bg',
  ])(
    'never throws on a hostile link (%#)',
    (search) => {
      const state = parStateFromLink(search)
      expect(() => parResult(state)).not.toThrow()
      expect(() => parCorrection(state)).not.toThrow()
      for (const direction of ['darker', 'lighter'] as const) {
        expect(() => parReducer(parReducer(state, { type: 'apply', direction }), { type: 'undo' })).not.toThrow()
      }
      expect(() => linkSearch(state)).not.toThrow()
    },
  )
})
