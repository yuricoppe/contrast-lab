/**
 * The Par view (GLOSSARY.md: "Par"), layout A of the prototype in #5
 * (docs/ux/screens.md). It renders the state machine in src/par and sends it
 * events; it holds no logic of its own beyond the announcement delay.
 */
import { useEffect, useReducer, useState } from 'react'
import type { Rgb } from './contrast/contrast.ts'
import type { Verdict } from './contrast/criteria.ts'
import { toHex } from './contrast/hex.ts'
import { copy } from './copy.ts'
import {
  initialParState,
  parReducer,
  parResult,
  type ColourPair,
  type Field,
  type FieldError,
  type ParResult,
  type ParState,
} from './par/par.ts'

/** Wait this long after the last change before announcing (spec: ~0.5 s). */
const ANNOUNCE_DELAY_MS = 500

export function ParView() {
  const [state, dispatch] = useReducer(parReducer, undefined, initialParState)
  const result = parResult(state)
  const announcement = useDelayedAnnouncement(state, announcementFor(state, result))

  const fieldProps = (field: Field) => ({
    field,
    text: state.text[field],
    colour: state.pair[field],
    error: state.errors[field],
    onEdit: (text: string, commit: boolean) => dispatch({ type: 'edit', field, text, commit }),
    onLeave: () => dispatch({ type: 'commit', field }),
  })

  return (
    <main className="par-view">
      <h1 className="par-view__title">{copy.appName}</h1>

      {/* Hidden, not removed, so the fields do not jump at the first change. */}
      <p className="par-view__example" data-hidden={state.status !== 'exemplo' || undefined}>
        {copy.exampleLabel}
      </p>

      <div className="par-view__fields">
        <ColourField {...fieldProps('foreground')} />
        <button type="button" className="par-view__button par-view__invert" onClick={() => dispatch({ type: 'invert' })}>
          <span aria-hidden="true">{copy.invertIcon} </span>
          {copy.invert}
        </button>
        <ColourField {...fieldProps('background')} />
      </div>

      {result ? (
        <>
          <Sample pair={state.pair} />
          <div className="par-view__ratio">
            <p className="par-view__ratio-line">
              <span className="par-view__ratio-label">{copy.ratioLabel}</span>{' '}
              <span className="par-view__ratio-value">{copy.ratioValue(result.ratioText)}</span>
            </p>
            {result.composited && <p className="par-view__hint">{copy.composited(toHex(result.composited))}</p>}
          </div>
          <ResultTable result={result} />
        </>
      ) : (
        <>
          <div className="par-view__sample par-view__sample--empty" aria-hidden="true" />
          <p className="par-view__no-result">{copy.noResult[state.noResultField ?? 'foreground']}</p>
        </>
      )}

      <details className="par-view__explanation">
        <summary>{copy.explanationTitle}</summary>
        {copy.explanation.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </details>

      <p className="visually-hidden" aria-live="polite">
        {announcement}
      </p>
    </main>
  )
}

function announcementFor(state: ParState, result: ParResult | null): string | null {
  if (state.lastChange === null) return null
  if (!result) return copy.noResult[state.noResultField ?? 'foreground']
  const summary = copy.summary(result.ratioText, result.passed, result.total)
  if (state.lastChange === 'invert') {
    return copy.invertedSummary(toHex(state.pair.foreground), toHex(state.pair.background), summary)
  }
  return summary
}

type ColourFieldProps = {
  field: Field
  text: string
  colour: Rgb
  error: FieldError | null
  onEdit: (text: string, commit: boolean) => void
  onLeave: () => void
}

function ColourField({ field, text, colour, error, onEdit, onLeave }: ColourFieldProps) {
  const id = `par-${field}`
  const { label, picker } = copy.field[field]
  const describedBy = error ? `${id}-hint ${id}-error` : `${id}-hint`
  return (
    <div className="par-view__field">
      <label htmlFor={id}>{label}</label>
      <div className="par-view__field-row">
        <input
          id={id}
          className="par-view__input"
          value={text}
          // A paste arrives whole, so its error shows at once (F1); typing waits for blur.
          onChange={(e) => onEdit(e.target.value, (e.nativeEvent as InputEvent).inputType === 'insertFromPaste')}
          onBlur={onLeave}
          aria-invalid={error !== null}
          aria-describedby={describedBy}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
        />
        <input
          type="color"
          className="par-view__swatch"
          aria-label={picker}
          value={toHex(colour).toLowerCase()}
          onChange={(e) => onEdit(e.target.value.toUpperCase(), true)}
        />
      </div>
      <p id={`${id}-hint`} className="par-view__hint">
        {copy.hexHint}
      </p>
      {error && (
        <p id={`${id}-error`} className="par-view__error">
          <span aria-hidden="true">{copy.errorIcon} </span>
          {copy.fieldError[error]}
        </p>
      )}
    </div>
  )
}

function Sample({ pair }: { pair: ColourPair }) {
  const foreground = toHex(pair.foreground)
  const background = toHex(pair.background)
  // The person's own colours, not interface colours: inline by design (principle 4).
  return (
    <div
      className="par-view__sample"
      role="img"
      aria-label={copy.sampleName(foreground, background)}
      style={{ color: foreground, backgroundColor: background }}
    >
      <span>{copy.sampleNormalText}</span>
      <span className="par-view__sample-large">{copy.sampleLargeText}</span>
      <span className="par-view__sample-graphic" style={{ borderColor: foreground }}>
        {copy.sampleGraphicIcon}
      </span>
    </div>
  )
}

function ResultTable({ result }: { result: ParResult }) {
  return (
    <table className="par-view__table">
      <caption>{copy.table.caption}</caption>
      <thead>
        <tr>
          <th scope="col">{copy.table.use}</th>
          <th scope="col">{copy.table.aa}</th>
          <th scope="col">{copy.table.aaa}</th>
        </tr>
      </thead>
      <tbody>
        {result.uses.map(({ use, aa, aaa }) => (
          <tr key={use}>
            <th scope="row">
              {copy.use[use].name}
              {copy.use[use].detail && <span className="par-view__use-detail"> {copy.use[use].detail}</span>}
            </th>
            <td>
              <VerdictCell level={copy.table.aa} verdict={aa} />
            </td>
            <td>
              <VerdictCell level={copy.table.aaa} verdict={aaa} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Icon and word, never colour alone (principle 4). The level prefix shows only on narrow screens. */
function VerdictCell({ level, verdict }: { level: string; verdict: Verdict | null }) {
  const prefix = <span className="par-view__level">{copy.levelPrefix(level)}</span>
  if (!verdict) {
    return (
      <>
        {prefix}
        <span className="par-view__wide-only">{copy.notApplicable}</span>
        <span className="par-view__narrow-only">{copy.notApplicableAfterLevel}</span>
      </>
    )
  }
  const { icon, word } = verdict.passes ? copy.verdict.pass : copy.verdict.fail
  return (
    <span className={verdict.passes ? undefined : 'par-view__verdict--fail'}>
      {prefix}
      <span aria-hidden="true">{icon} </span>
      <strong>{word}</strong>
      {copy.verdict.separator}
      {copy.verdict.detail(verdict)}
    </span>
  )
}

/**
 * Announces `text` once the person has stopped changing the pair for
 * ANNOUNCE_DELAY_MS: the delay restarts on every change (every new state), not
 * only when the text changes, so a valid prefix typed on the way is not read.
 */
function useDelayedAnnouncement(state: ParState, text: string | null): string {
  const [announced, setAnnounced] = useState('')
  useEffect(() => {
    if (text === null) return
    const timer = setTimeout(() => setAnnounced(text), ANNOUNCE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [state, text])
  return announced
}
