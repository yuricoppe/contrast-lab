/**
 * The Par view's state machine (flow F1 in docs/ux/flows.md). Pure: events in,
 * state out. The interface only renders this state and sends events.
 */
import { composite, type Rgb, type Rgba } from '../contrast/contrast.ts'
import { correctBackground, correctForeground, type Correction, type Direction } from '../contrast/correction.ts'
import { evaluatePair, formatRatio, type Criterion, type Use, type UseResult } from '../contrast/criteria.ts'
import { isFullHex, readHex, toHexWithAlpha } from '../contrast/hex.ts'

export type Field = 'foreground' | 'background'

/** GLOSSARY.md: Par de cores. */
export type ColourPair = Record<Field, Rgb>

export type ParEvent =
  /** The field's text changed. `commit` when it arrived whole (pasted, or picked in the native picker). */
  | { type: 'edit'; field: Field; text: string; commit?: boolean }
  /** The person left the field ("sair do campo"). */
  | { type: 'leave'; field: Field }
  | { type: 'invert' }
  /** Write the Correção in this direction into the colour that changes (flow F2). */
  | { type: 'apply'; direction: Direction }
  /** Put back the pair from before the last Correção applied. */
  | { type: 'undo' }
  /** Choose the Alvo; it then stays until chosen again, whatever the pair. */
  | ({ type: 'choose-alvo' } & AlvoChoice)
  /** Choose which colour of the pair the Correção changes. */
  | { type: 'choose-changing'; field: Field }

/** F1's states: Exemplo until the first change, then Pronto, Inválido or Fundo transparente. */
export type ParStatus = 'exemplo' | 'pronto' | 'invalido' | 'fundo-transparente'

export type FieldError = 'empty' | 'not-a-colour' | 'transparent-background'

/** The last change the person made, so the view can say what happened. */
export type ParChange = 'edit' | 'invert' | 'apply' | 'undo' | 'choose-alvo' | 'choose-changing'

export type Level = 'aa' | 'aaa'

/** An Alvo as the person chooses it: an Uso and a level. */
export type AlvoChoice = { use: Use; level: Level }

/** One key per Alvo, shared by the link and the select: "normal-aaa". */
export const alvoKey = ({ use, level }: AlvoChoice) => `${use}-${level}`

/** The Alvos the person can choose, in the order the select lists them. */
export const ALVO_CHOICES: ReadonlyArray<AlvoChoice> = [
  { use: 'normal', level: 'aa' },
  { use: 'normal', level: 'aaa' },
  { use: 'large', level: 'aa' },
  { use: 'large', level: 'aaa' },
  { use: 'graphic', level: 'aa' },
]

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
  /** What the "Sem resultado" message points to, when there is no result. */
  noResultField: Field | 'both' | null
  /** The last pair both fields read as; it keeps the pickers on a real colour when there is no result. */
  pair: ColourPair
  /** The foreground as read, with its alpha: `pair.foreground` is this composited over the background when transparent. */
  judgedForeground: Rgba
  /** The view was opened from a link with an unreadable value; shown while a field still shows an error. */
  linkNotice: boolean
  /** What Desfazer restores, until the pair changes again; never in the link (OPEN-QUESTIONS 20). */
  undo: ParUndo | null
  /** The Alvo the person chose; null while the default follows the pair (OPEN-QUESTIONS 18). */
  alvo: AlvoChoice | null
  /** The colour the Correção changes: the foreground unless the person chose the background. */
  changing: Field
}

export type ParUndo = {
  /** The Correção applied, so focus can return to its button. */
  direction: Direction
  /** The view as it was before applying. */
  previous: Settled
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
    judgedForeground: { ...pair.foreground, a: 1 },
    linkNotice: false,
    undo: null,
    alvo: null,
    changing: 'foreground',
  }
}

export function parReducer(state: ParState, event: ParEvent): ParState {
  if (event.type === 'apply') return applyCorrection(state, event.direction)
  if (event.type === 'undo') return undoCorrection(state)
  // Choosing changes neither the pair nor Desfazer, only which Correção is shown.
  if (event.type === 'choose-alvo') {
    if (!ALVO_CHOICES.some((a) => a.use === event.use && a.level === event.level)) return state
    return { ...state, alvo: { use: event.use, level: event.level }, lastChange: 'choose-alvo' }
  }
  if (event.type === 'choose-changing') return { ...state, changing: event.field, lastChange: 'choose-changing' }
  const next = reduce(state, event)
  return {
    ...next,
    alvo: state.alvo,
    changing: state.changing,
    // The link notice stays while any field still shows an error.
    linkNotice: state.linkNotice && (next.errors.foreground !== null || next.errors.background !== null),
    // Desfazer lasts until the pair changes; leaving a field does not change it.
    undo: event.type === 'leave' ? state.undo : null,
  }
}

/** The pair and its fields: what a change of the pair, and Desfazer, set. */
type Settled = Omit<ParState, 'linkNotice' | 'undo' | 'alvo' | 'changing'>

function applyCorrection(state: ParState, direction: Direction): ParState {
  const correction = parCorrection(state)
  const option = correction?.options.find((o) => o.direction === direction)
  if (!correction || !option) return state
  const { field } = correction
  // Desfazer restores the view as it is now; a Desfazer this one replaces is not kept, so undo never chains.
  const { status, lastChange, text, committed, errors, noResultField, pair, judgedForeground } = state
  const previous: Settled = { status, lastChange, text, committed, errors, noResultField, pair, judgedForeground }
  const next = settle(
    { ...state.text, [field]: toHexWithAlpha(option.colour) },
    { ...state.committed, [field]: true },
    state,
    'apply',
  )
  return { ...next, linkNotice: state.linkNotice, undo: { direction, previous }, alvo: state.alvo, changing: state.changing }
}

function undoCorrection(state: ParState): ParState {
  if (!state.undo) return state
  const { previous } = state.undo
  // Back to the pair from before, as a change: from the Exemplo it is now that pair, in the link.
  return {
    ...previous,
    status: previous.status === 'exemplo' ? 'pronto' : previous.status,
    lastChange: 'undo',
    linkNotice: state.linkNotice,
    undo: null,
    alvo: state.alvo,
    changing: state.changing,
  }
}

function reduce(state: ParState, event: Exclude<ParEvent, { type: 'apply' | 'undo' | 'choose-alvo' | 'choose-changing' }>): Settled {
  switch (event.type) {
    case 'edit': {
      // While typing, an error stays only on a field already showing one: it
      // can clear as soon as the value reads as a colour, but it does not change
      // kind key by key (never "not a colour" to "transparent" mid-word).
      const held = event.commit ? null : state.errors[event.field]
      return settle(
        { ...state.text, [event.field]: event.text },
        { ...state.committed, [event.field]: event.commit === true || held !== null },
        state,
        'edit',
        { [event.field]: held },
      )
    }
    case 'leave': {
      // Leaving re-reads the field without holding its error: a short hex like
      // "#1F2" counts once the person is done with it.
      if (state.committed[event.field] && state.errors[event.field] === null) return state
      const left = settle(state.text, { ...state.committed, [event.field]: true }, state, state.lastChange ?? 'edit')
      // Leaving a field whose value is fine changes nothing on screen: the
      // example stays the example, and nothing is announced.
      const nothingChanged = state.errors[event.field] === null && left.errors[event.field] === null
      return nothingChanged ? { ...state, committed: left.committed } : left
    }
    case 'invert':
      // Inverting is a deliberate act: both values become final, so a moved
      // value that is not a colour, or a transparent one now in the
      // background, shows its error with its text.
      return settle(
        { foreground: state.text.background, background: state.text.foreground },
        { foreground: true, background: true },
        // The kept pair swaps too, so the native pickers follow their text.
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
function settle(
  text: Record<Field, string>,
  committed: Record<Field, boolean>,
  previous: ParState,
  change: ParChange,
  held: Partial<Record<Field, FieldError | null>> = {},
): Settled {
  const foreground = readHex(text.foreground)
  const background = readHex(text.background)
  const found: Record<Field, FieldError | null> = {
    foreground: committed.foreground ? foregroundError(text.foreground, foreground) : null,
    background: committed.background ? backgroundError(text.background, background) : null,
  }
  // A held error (a field being corrected) keeps its kind, and clears only
  // once the value is a full 6- or 8-digit colour: "#1F2" on the way to
  // "#1F2937" is not judged. Leaving the field (no held error) re-reads it.
  const keep = (field: Field): FieldError | null => {
    const heldError = held[field]
    if (!heldError) return found[field]
    if (found[field] !== null) return heldError
    return isFullHex(text[field]) ? null : heldError
  }
  const errors: Record<Field, FieldError | null> = { foreground: keep('foreground'), background: keep('background') }
  const base = { lastChange: change, text, committed, errors }

  if (errors.foreground || errors.background) {
    const invalid = [errors.foreground, errors.background].some((e) => e !== null && e !== 'transparent-background')
    return {
      ...base,
      status: invalid ? 'invalido' : 'fundo-transparente',
      noResultField: errors.foreground && errors.background ? 'both' : errors.foreground ? 'foreground' : 'background',
      pair: previous.pair,
      judgedForeground: previous.judgedForeground,
    }
  }

  if (foreground && background && background.a === 1) {
    const judged = foreground.a < 1 ? composite(foreground, background) : rgbOf(foreground)
    return {
      ...base,
      status: 'pronto',
      noResultField: null,
      pair: { foreground: judged, background: rgbOf(background) },
      judgedForeground: { ...rgbOf(foreground), a: foreground.a },
    }
  }

  // Not yet a usable colour, still being typed: keep the previous result.
  return { ...base, status: 'pronto', noResultField: null, pair: previous.pair, judgedForeground: previous.judgedForeground }
}

function foregroundError(text: string, foreground: Rgba | null): FieldError | null {
  if (foreground) return null
  return text.trim() === '' ? 'empty' : 'not-a-colour'
}

function backgroundError(text: string, background: Rgba | null): FieldError | null {
  if (!background) return text.trim() === '' ? 'empty' : 'not-a-colour'
  return background.a < 1 ? 'transparent-background' : null
}

/** Only the parsed channels go on: nothing typed reaches the page unparsed. */
const rgbOf = ({ r, g, b }: Rgb): Rgb => ({ r, g, b })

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
    composited: state.judgedForeground.a < 1 ? state.pair.foreground : null,
  }
}

/** GLOSSARY.md: Alvo, the Uso and level a Correção must reach. */
export type Alvo = { use: Use; level: Level; criterion: Criterion }

/** F2's states, derived from the pair and the Alvo (docs/ux/flows.md). */
export type CorrectionStatus = 'passa-no-alvo' | 'com-correcao' | 'alvo-inalcancavel'

export type ParCorrection = {
  /** The colour that changes. */
  field: Field
  alvo: Alvo
  status: CorrectionStatus
  /** In Alvo inalcançável: the other colour, when changing it reaches the Alvo; null when neither does. */
  offer: Field | null
  /** The colour as it is now, with its alpha, and its exact ratio. */
  before: { colour: Rgba; ratio: number }
  /** Nearest first; empty unless status is com-correcao. */
  options: Correction[]
}

/**
 * The default Alvo: the AA criterion with the highest minimum that the pair
 * fails, or normal text AA when no AA criterion fails (OPEN-QUESTIONS 18).
 */
function defaultAlvo(uses: UseResult[]): Alvo {
  const failing = uses.filter((u) => !u.aa.passes).sort((x, y) => y.aa.minimum - x.aa.minimum)[0]
  const { use, aa } = failing ?? uses.find((u) => u.use === 'normal') ?? uses[0]!
  return { use, level: 'aa', criterion: { id: aa.id, minimum: aa.minimum } }
}

/** The criterion of a chosen Alvo, from the same verdicts the result shows; null if that level does not exist for the Uso. */
function chosenAlvo(uses: UseResult[], choice: AlvoChoice): Alvo | null {
  const row = uses.find((u) => u.use === choice.use)
  const verdict = row ? row[choice.level] : null
  return verdict ? { ...choice, criterion: { id: verdict.id, minimum: verdict.minimum } } : null
}

/** The default Alvo for this state's pair: what the Alvo is while the person has not chosen one. */
export function parDefaultAlvo(state: ParState): Alvo {
  return defaultAlvo(evaluatePair(state.pair.foreground, state.pair.background).uses)
}

/** The Correção the view shows; null when there is no result (Inválido, Fundo transparente). */
export function parCorrection(state: ParState): ParCorrection | null {
  if (state.status === 'invalido' || state.status === 'fundo-transparente') return null
  const { ratio, uses } = evaluatePair(state.pair.foreground, state.pair.background)
  const alvo = (state.alvo && chosenAlvo(uses, state.alvo)) ?? defaultAlvo(uses)
  const { minimum } = alvo.criterion
  const field = state.changing
  const other: Field = field === 'foreground' ? 'background' : 'foreground'
  const before = { colour: field === 'foreground' ? state.judgedForeground : { ...state.pair.background, a: 1 }, ratio }
  const search = (f: Field) =>
    f === 'foreground'
      ? correctForeground(state.judgedForeground, state.pair.background, minimum)
      : correctBackground(state.judgedForeground, state.pair.background, minimum)
  if (ratio >= minimum) return { field, alvo, status: 'passa-no-alvo', offer: null, before, options: [] }
  const options = search(field)
  if (options.length > 0) return { field, alvo, status: 'com-correcao', offer: null, before, options }
  return { field, alvo, status: 'alvo-inalcancavel', offer: search(other).length > 0 ? other : null, before, options }
}
