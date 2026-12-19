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

/**
 * The search part for the pair the result is about, or null when there is
 * nothing to share: the untouched example (its address stays bare) and a
 * state with no result. Written from the state only, never re-read from the
 * fields, so the link always reproduces the result on screen.
 */
export function linkSearch(state: ParState): string | null {
  if (state.status === 'exemplo' || !parResult(state)) return null
  const { judgedForeground: fg } = state
  const foreground = hex6(fg) + (fg.a < 1 ? alpha2(fg.a) : '')
  const background = hex6(state.pair.background)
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

  // A readable value shows as the fields normally show it (#1F2937); an unreadable one shows as it came.
  const asShown = (value: string | null) => {
    const colour = value === null ? null : readHex(value)
    return colour ? `#${value?.trim().replace(/^#/, '').toUpperCase()}` : (value ?? '')
  }
  const opened = [
    { field: 'foreground' as const, text: asShown(foreground) },
    { field: 'background' as const, text: asShown(background) },
  ].reduce((state, { field, text }) => parReducer(state, { type: 'edit', field, text, commit: true }), initialParState())
  const unreadable = opened.errors.foreground !== null || opened.errors.background !== null
  return { ...opened, lastChange: null, linkNotice: unreadable }
}
