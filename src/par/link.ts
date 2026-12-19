/**
 * The Par view's state in the address bar (ADR 0001: no account, the link is
 * the state). Readable parameters: `?fg=1F2937&bg=FFFFFF`, normalised hex
 * without `#`; a transparent foreground keeps its alpha (8 digits).
 */
import type { Rgb } from '../contrast/contrast.ts'
import { readHex, toHex } from '../contrast/hex.ts'
import { initialParState, parReducer, parResult, type Field, type ParState } from './par.ts'

const PARAM: Record<Field, string> = { foreground: 'fg', background: 'bg' }

const hex6 = (c: Rgb) => toHex(c).slice(1)
const alpha2 = (a: number) => Math.round(a * 255).toString(16).padStart(2, '0').toUpperCase()

/** The search part for the current pair, or null while there is no result to share. */
export function linkSearch(state: ParState): string | null {
  if (!parResult(state)) return null
  // Prefer what the fields say (it keeps a transparent foreground's alpha); a
  // field still being typed falls back to the pair the result is about.
  const typed = readHex(state.text.foreground)
  const foreground = typed ? hex6(typed) + (typed.a < 1 ? alpha2(typed.a) : '') : hex6(state.pair.foreground)
  const background = hex6(readHex(state.text.background) ?? state.pair.background)
  return `?${new URLSearchParams({ [PARAM.foreground]: foreground, [PARAM.background]: background })}`
}

/**
 * The state a link opens: the example when it carries no pair; otherwise both
 * values, final, as if pasted: an unreadable or missing one shows its error,
 * with the link notice. Opening is not a change the person made, so
 * `lastChange` stays null. Never throws (AGENTS.md rule 25).
 */
export function parStateFromLink(search: string): ParState {
  const params = new URLSearchParams(search)
  const foreground = params.get(PARAM.foreground)
  const background = params.get(PARAM.background)
  if (foreground === null && background === null) return initialParState()

  const opened = [
    { field: 'foreground' as const, text: foreground ?? '' },
    { field: 'background' as const, text: background ?? '' },
  ].reduce((state, { field, text }) => parReducer(state, { type: 'edit', field, text, commit: true }), initialParState())
  const unreadable = opened.errors.foreground !== null || opened.errors.background !== null
  return { ...opened, lastChange: null, linkNotice: unreadable }
}
