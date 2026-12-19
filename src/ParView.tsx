/**
 * The Par view (GLOSSARY.md: "Par"), layout A of the prototype in #5
 * (docs/ux/screens.md). It renders the state machine in src/par and sends it
 * events; it holds no logic of its own beyond the announcement delay.
 */
import { useEffect, useReducer, useRef, useState } from 'react'
import type { Verdict } from './contrast/criteria.ts'
import { toHex } from './contrast/hex.ts'
import { copy } from './copy.ts'
import { initialParState, parReducer, parResult, type Field, type ParResult, type ParState } from './par/par.ts'

/** Wait this long after the last change before announcing (spec: ~0.5 s). */
const ANNOUNCE_DELAY_MS = 500

export function ParView() {
  const [state, dispatch] = useReducer(parReducer, undefined, initialParState)
  const result = parResult(state)
  const announcement = useDelayedAnnouncement(copy.summary(result.ratioText, result.passed, result.total))

  const edit = (field: Field) => (text: string) => dispatch({ type: 'edit', field, text })

  return (
    <main className="par-view">
      <h1 className="par-view__title">{copy.appName}</h1>

      {state.isExample && <p className="par-view__example">{copy.exampleLabel}</p>}

      <div className="par-view__fields">
        <ColourField field="foreground" state={state} onChange={edit('foreground')} />
        <button type="button" className="par-view__button" onClick={() => dispatch({ type: 'invert' })}>
          <span aria-hidden="true">⇅ </span>
          {copy.invert}
        </button>
        <ColourField field="background" state={state} onChange={edit('background')} />
      </div>

      <Sample result={result} />

      <p className="par-view__ratio">
        <span className="par-view__ratio-label">{copy.ratioLabel}</span>{' '}
        <span className="par-view__ratio-value">{copy.ratioValue(result.ratioText)}</span>
      </p>

      <ResultTable result={result} />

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

function ColourField({ field, state, onChange }: { field: Field; state: ParState; onChange: (text: string) => void }) {
  const id = `par-${field}`
  const { label, picker } = copy.field[field]
  return (
    <div className="par-view__field">
      <label htmlFor={id}>{label}</label>
      <div className="par-view__field-row">
        <input
          id={id}
          className="par-view__input"
          value={state.text[field]}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={`${id}-hint`}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
        />
        <input
          type="color"
          className="par-view__swatch"
          aria-label={picker}
          value={toHex(state.pair[field]).toLowerCase()}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
        />
      </div>
      <p id={`${id}-hint`} className="par-view__hint">
        {copy.hexHint}
      </p>
    </div>
  )
}

function Sample({ result }: { result: ParResult }) {
  const foreground = toHex(result.pair.foreground)
  const background = toHex(result.pair.background)
  // The person's own colours, not interface colours: inline by design (principle 4).
  return (
    <div
      className="par-view__sample"
      role="img"
      aria-label={copy.sampleName(foreground, background)}
      style={{ color: foreground, backgroundColor: background }}
    >
      <span className="par-view__sample-normal">{copy.sampleNormalText}</span>
      <span className="par-view__sample-large">{copy.sampleLargeText}</span>
      <span className="par-view__sample-graphic" style={{ borderColor: foreground }}>
        ★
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

/** Icon and word, never colour alone (principle 4). The level prefix shows only on narrow screens, where the column headers are hidden. */
function VerdictCell({ level, verdict }: { level: string; verdict: Verdict | null }) {
  const prefix = <span className="par-view__level">{level}: </span>
  if (!verdict) {
    return (
      <>
        {prefix}
        <span className="par-view__wide-only">{copy.notApplicable}</span>
        <span className="par-view__narrow-only">{copy.notApplicableAfterLevel}</span>
      </>
    )
  }
  return (
    <span className={verdict.passes ? 'par-view__verdict' : 'par-view__verdict par-view__verdict--fail'}>
      {prefix}
      <span aria-hidden="true">{verdict.passes ? '✓ ' : '✕ '}</span>
      <strong>{verdict.passes ? copy.passes : copy.fails}</strong> — {copy.verdictDetail(verdict)}
    </span>
  )
}

/**
 * Announces `text` once it has stopped changing for ANNOUNCE_DELAY_MS, so
 * typing is not read key by key. Nothing is announced on load: only a change
 * the person made.
 */
function useDelayedAnnouncement(text: string): string {
  const [announced, setAnnounced] = useState('')
  const onLoad = useRef<string | null>(text)
  useEffect(() => {
    if (onLoad.current === text) return
    onLoad.current = null
    const timer = setTimeout(() => setAnnounced(text), ANNOUNCE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [text])
  return announced
}
