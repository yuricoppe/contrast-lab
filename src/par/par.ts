/**
 * The Par view's state machine (flow F1 in docs/ux/flows.md). Pure: events in,
 * state out. The interface only renders this state and sends events.
 */
import type { Rgb } from '../contrast/contrast.ts'
import { evaluatePair, formatRatio, type UseResult } from '../contrast/criteria.ts'
import { readHex } from '../contrast/hex.ts'

export type Field = 'foreground' | 'background'

/** GLOSSARY.md: Par de cores. */
export type ColourPair = Record<Field, Rgb>

export type ParEvent = { type: 'edit'; field: Field; text: string } | { type: 'invert' }

/**
 * F1's states built so far: Exemplo until the person changes anything, then
 * Pronto. Inválido and Fundo transparente arrive with #8.
 */
export type ParStatus = 'exemplo' | 'pronto'

/** The last change the person made, so the view can say what happened. */
export type ParChange = 'edit' | 'invert'

export type ParState = {
  status: ParStatus
  /** Null while the example is untouched: nothing to announce on load. */
  lastChange: ParChange | null
  /** What each field shows, exactly as typed. */
  text: Record<Field, string>
  /** The pair the result is about: the last one both fields read as opaque colours. */
  pair: ColourPair
}

export type ParResult = {
  ratioText: string
  uses: UseResult[]
  passed: number
  total: number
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
    pair: { foreground: { ...pair.foreground }, background: { ...pair.background } },
  }
}

export function parReducer(state: ParState, event: ParEvent): ParState {
  switch (event.type) {
    case 'edit':
      return changeText({ ...state.text, [event.field]: event.text }, state.pair, 'edit')
    case 'invert':
      // The kept pair swaps too, so the result never points the other way round from the fields.
      return changeText(
        { foreground: state.text.background, background: state.text.foreground },
        { foreground: state.pair.background, background: state.pair.foreground },
        'invert',
      )
  }
}

/**
 * Keeps the text as typed and moves the pair only when both fields read as
 * opaque colours. Anything else leaves the previous pair (and so the previous
 * result) in place: #8 replaces this with the Inválido and Fundo transparente
 * states.
 */
function changeText(text: Record<Field, string>, previous: ColourPair, change: ParChange): ParState {
  const foreground = readHex(text.foreground)
  const background = readHex(text.background)
  const opaque = foreground !== null && background !== null && foreground.a === 1 && background.a === 1
  return {
    status: 'pronto',
    lastChange: change,
    text,
    pair: opaque ? { foreground: rgbOf(foreground), background: rgbOf(background) } : previous,
  }
}

/** Only the parsed channels go on: nothing typed reaches the page unparsed. */
const rgbOf = ({ r, g, b }: Rgb): Rgb => ({ r, g, b })

export function parResult(state: ParState): ParResult {
  const { ratio, uses } = evaluatePair(state.pair.foreground, state.pair.background)
  const verdicts = uses.flatMap((u) => (u.aaa ? [u.aa, u.aaa] : [u.aa]))
  return {
    ratioText: formatRatio(ratio),
    uses,
    passed: verdicts.filter((v) => v.passes).length,
    total: verdicts.length,
  }
}
