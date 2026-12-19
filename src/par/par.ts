/**
 * The Par view's state machine (flow F1 in docs/ux/flows.md). Pure: events in,
 * state out. The interface only renders this state and sends events.
 */
import type { Rgb } from '../contrast/contrast.ts'
import { evaluatePair, formatRatio, type UseResult } from '../contrast/criteria.ts'
import { readHex } from '../contrast/hex.ts'

export type Field = 'foreground' | 'background'

export type ParEvent = { type: 'edit'; field: Field; text: string } | { type: 'invert' }

export type ParState = {
  /** What each field shows, exactly as typed. */
  text: Record<Field, string>
  /** The last pair both fields agreed on; the result is always of this pair. */
  pair: Record<Field, Rgb>
  /** True until the person changes anything (the example label). */
  isExample: boolean
}

export type ParResult = {
  pair: Record<Field, Rgb>
  ratioText: string
  uses: UseResult[]
  passed: number
  total: number
}

const EXAMPLE = { foreground: '#808080', background: '#FFFFFF' } as const

export function initialParState(): ParState {
  return withText({ ...EXAMPLE }, null, true)
}

export function parReducer(state: ParState, event: ParEvent): ParState {
  switch (event.type) {
    case 'edit':
      return withText({ ...state.text, [event.field]: event.text }, state.pair, false)
    case 'invert':
      return withText({ foreground: state.text.background, background: state.text.foreground }, state.pair, false)
  }
}

/**
 * Keeps the text as typed and moves the pair only when both fields read as
 * opaque colours. Incomplete or transparent values leave the last result in
 * place (transparency arrives with #8).
 */
function withText(text: Record<Field, string>, previous: Record<Field, Rgb> | null, isExample: boolean): ParState {
  const foreground = readHex(text.foreground)
  const background = readHex(text.background)
  const opaque = foreground && background && foreground.a === 1 && background.a === 1
  const pair = opaque ? { foreground, background } : previous
  if (!pair) throw new Error('The example pair must be readable')
  return { text, pair: { foreground: rgb(pair.foreground), background: rgb(pair.background) }, isExample }
}

const rgb = ({ r, g, b }: Rgb): Rgb => ({ r, g, b })

export function parResult(state: ParState): ParResult {
  const { ratio, uses } = evaluatePair(state.pair.foreground, state.pair.background)
  const verdicts = uses.flatMap((u) => (u.aaa ? [u.aa, u.aaa] : [u.aa]))
  return {
    pair: state.pair,
    ratioText: formatRatio(ratio),
    uses,
    passed: verdicts.filter((v) => v.passes).length,
    total: verdicts.length,
  }
}
