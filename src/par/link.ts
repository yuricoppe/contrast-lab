/**
 * The Par view's state in the address bar (ADR 0001: no account, the link is
 * the state). Readable parameters: `?fg=1F2937&bg=FFFFFF`, normalised hex
 * without `#`; a transparent foreground keeps its alpha (8 digits). The Alvo
 * (`alvo=normal-aaa`) and the colour that changes (`muda=bg`) follow only when
 * they differ from the default (OPEN-QUESTIONS 21).
 */
import { readHex, toHex, toHexWithAlpha } from '../contrast/hex.ts'
import { ALVO_CHOICES, initialParState, parDefaultAlvo, parReducer, parResult, type Field, type ParState } from './par.ts'

const PARAM: Record<Field, string> = { foreground: 'fg', background: 'bg' }
const ALVO_PARAM = 'alvo'
const CHANGING_PARAM = 'muda'

const alvoValue = ({ use, level }: { use: string; level: string }) => `${use}-${level}`

/**
 * The search part for the pair the result is about, or null when there is
 * nothing to share: the untouched example (its address stays bare) and a
 * state with no result. Written from the state only, never re-read from the
 * fields, so the link always reproduces the result on screen.
 */
export function linkSearch(state: ParState): string | null {
  if (!parResult(state)) return null
  const params = new URLSearchParams({
    [PARAM.foreground]: toHexWithAlpha(state.judgedForeground).slice(1),
    [PARAM.background]: toHex(state.pair.background).slice(1),
  })
  if (state.alvo && alvoValue(state.alvo) !== alvoValue(parDefaultAlvo(state))) params.set(ALVO_PARAM, alvoValue(state.alvo))
  if (state.changing !== 'foreground') params.set(CHANGING_PARAM, PARAM[state.changing])
  // The untouched example, with nothing chosen, keeps its address bare.
  if (state.status === 'exemplo' && params.size === 2) return null
  return `?${params}`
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
  const choices = (state: ParState): ParState => {
    // An unreadable Alvo or colour is ignored, with no notice: the pair opens right.
    const alvo = ALVO_CHOICES.find((a) => alvoValue(a) === params.get(ALVO_PARAM))
    const withAlvo = alvo ? parReducer(state, { type: 'choose-alvo', ...alvo }) : state
    const changing = params.get(CHANGING_PARAM) === PARAM.background ? parReducer(withAlvo, { type: 'choose-changing', field: 'background' }) : withAlvo
    return { ...changing, lastChange: state.lastChange }
  }
  if (foreground === null && background === null) return choices(initialParState())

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
  return choices({ ...opened, lastChange: null, linkNotice: unreadable })
}
