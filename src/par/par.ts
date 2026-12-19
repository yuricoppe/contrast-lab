/**
 * The Par view's state machine (flow F1 in docs/ux/flows.md). Pure: events in,
 * state out. The interface only renders this state and sends events.
 */
import type { Rgb } from '../contrast/contrast.ts'
import { evaluatePair, formatRatio, type UseResult } from '../contrast/criteria.ts'
import { readHex, type Rgba } from '../contrast/hex.ts'

export type Field = 'foreground' | 'background'

/** GLOSSARY.md: Par de cores. */
export type ColourPair = Record<Field, Rgb>

export type ParEvent =
  /** The field's text changed. `commit` when it arrived whole (pasted, or picked in the native picker). */
  | { type: 'edit'; field: Field; text: string; commit?: boolean }
  /** The person left the field. */
  | { type: 'commit'; field: Field }
  | { type: 'invert' }

/** F1's states: Exemplo until the first change, then Pronto, Inválido or Fundo transparente. */
export type ParStatus = 'exemplo' | 'pronto' | 'invalido' | 'fundo-transparente'

export type FieldError = 'not-a-colour' | 'transparent-background'

/** The last change the person made, so the view can say what happened. */
export type ParChange = 'edit' | 'invert'

export type ParState = {
  status: ParStatus
  /** Null while the example is untouched: nothing to announce on load. */
  lastChange: ParChange | null
  /** What each field shows, exactly as typed. */
  text: Record<Field, string>
  /** Whether a field's value is final (left or pasted), so its error may show. */
  committed: Record<Field, boolean>
  /** The error shown under each field, if any. */
  errors: Record<Field, FieldError | null>
  /** The field the "Sem resultado" message points to, when there is no result. */
  noResultField: Field | null
  /** The last pair both fields read as; it keeps the pickers on a real colour when there is no result. */
  pair: ColourPair
  /** The foreground actually judged when the typed one was transparent (composited over the background). */
  composited: Rgb | null
}

export type ParResult = {
  ratioText: string
  uses: UseResult[]
  passed: number
  total: number
  composited: Rgb | null
}

const EXAMPLE = {
  text: { foreground: '#808080', background: '#FFFFFF' },
  pair: { foreground: { r: 0x80, g: 0x80, b: 0x80 }, background: { r: 0xff, g: 0xff, b: 0xff } },
} as const

export function initialParState(): ParState {
  const { text, pair } = EXAMPLE
  return {
    status: 'exemplo',
    lastChange: null,
    text: { ...text },
    committed: { foreground: false, background: false },
    errors: { foreground: null, background: null },
    noResultField: null,
    pair: { foreground: { ...pair.foreground }, background: { ...pair.background } },
    composited: null,
  }
}

export function parReducer(state: ParState, event: ParEvent): ParState {
  switch (event.type) {
    case 'edit':
      return settle(
        { ...state.text, [event.field]: event.text },
        // While typing, an error stays only on a field already showing one, until it is corrected.
        { ...state.committed, [event.field]: event.commit === true || state.errors[event.field] !== null },
        state,
        'edit',
      )
    case 'commit':
      return state.committed[event.field]
        ? state
        : settle(state.text, { ...state.committed, [event.field]: true }, state, state.lastChange ?? 'edit')
    case 'invert':
      // Everything swaps together: texts, which field is final, and the kept pair.
      return settle(
        { foreground: state.text.background, background: state.text.foreground },
        { foreground: state.committed.background, background: state.committed.foreground },
        { ...state, pair: { foreground: state.pair.background, background: state.pair.foreground } },
        'invert',
      )
  }
}

/**
 * Reads both fields and decides the state. A value still being typed (not
 * final) that is not a usable colour leaves the previous result in place;
 * a final one shows its error and removes the result.
 */
function settle(text: Record<Field, string>, committed: Record<Field, boolean>, previous: ParState, change: ParChange): ParState {
  const foreground = readHex(text.foreground)
  const background = readHex(text.background)
  const errors: Record<Field, FieldError | null> = {
    foreground: committed.foreground && !foreground ? 'not-a-colour' : null,
    background: committed.background ? backgroundError(background) : null,
  }
  const base = { lastChange: change, text, committed, errors }

  if (errors.foreground || errors.background) {
    const invalid = errors.foreground === 'not-a-colour' || errors.background === 'not-a-colour'
    return {
      ...base,
      status: invalid ? 'invalido' : 'fundo-transparente',
      noResultField: errors.foreground ? 'foreground' : 'background',
      pair: previous.pair,
      composited: null,
    }
  }

  if (foreground && background && background.a === 1) {
    const judged = foreground.a < 1 ? composite(foreground, background) : rgbOf(foreground)
    return {
      ...base,
      status: 'pronto',
      noResultField: null,
      pair: { foreground: judged, background: rgbOf(background) },
      composited: foreground.a < 1 ? judged : null,
    }
  }

  // Not yet a usable colour, still being typed: keep the previous result.
  return { ...base, status: 'pronto', noResultField: null, pair: previous.pair, composited: previous.composited }
}

function backgroundError(background: Rgba | null): FieldError | null {
  if (!background) return 'not-a-colour'
  return background.a < 1 ? 'transparent-background' : null
}

/** Only the parsed channels go on: nothing typed reaches the page unparsed. */
const rgbOf = ({ r, g, b }: Rgb): Rgb => ({ r, g, b })

/** What the browser shows: the foreground blended over an opaque background, rounded to whole channels. */
function composite(foreground: Rgba, background: Rgb): Rgb {
  const mix = (f: number, b: number) => Math.round(f * foreground.a + b * (1 - foreground.a))
  return { r: mix(foreground.r, background.r), g: mix(foreground.g, background.g), b: mix(foreground.b, background.b) }
}

/** Null when there is no result to show (Inválido, Fundo transparente). */
export function parResult(state: ParState): ParResult | null {
  if (state.status === 'invalido' || state.status === 'fundo-transparente') return null
  const { ratio, uses } = evaluatePair(state.pair.foreground, state.pair.background)
  const verdicts = uses.flatMap((u) => (u.aaa ? [u.aa, u.aaa] : [u.aa]))
  return {
    ratioText: formatRatio(ratio),
    uses,
    passed: verdicts.filter((v) => v.passes).length,
    total: verdicts.length,
    composited: state.composited,
  }
}
