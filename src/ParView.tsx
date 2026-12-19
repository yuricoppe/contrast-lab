/**
 * The Par view (GLOSSARY.md: "Par"), layout A of the prototype in #5
 * (docs/ux/screens.md). It renders the state machine in src/par and sends it
 * events; it holds no logic of its own beyond the announcement delay.
 */
import { useEffect, useReducer, useRef, useState } from 'react'
import type { Rgb } from './contrast/contrast.ts'
import type { Verdict } from './contrast/criteria.ts'
import { toHex } from './contrast/hex.ts'
import { copy } from './copy.ts'
import {
  parReducer,
  parResult,
  type ColourPair,
  type Field,
  type FieldError,
  type ParResult,
  type ParState,
} from './par/par.ts'
import { linkSearch, parStateFromLink } from './par/link.ts'
import { CorrecaoPrototype } from './prototype/CorrecaoPrototype.tsx'

/** Wait this long after the last change before announcing (spec: ~0.5 s). */
const ANNOUNCE_DELAY_MS = 500
/** How long "Link copiado" stays next to the button (spec: a few seconds). */
const COPY_MESSAGE_MS = 4000

export function ParView() {
  const [state, dispatch] = useReducer(parReducer, window.location.search, parStateFromLink)
  const result = parResult(state)
  const announcement = useDelayedAnnouncement(state, announcementFor(state, result))
  useLinkInAddressBar(state)
  // The slot above the fields exists only if the page opened on the example or with the link notice;
  // once there, it keeps its space so the fields never jump.
  const [opening] = useState(() => ({ example: state.status === 'exemplo', notice: state.linkNotice }))

  const fieldProps = (field: Field) => ({
    field,
    text: state.text[field],
    colour: state.pair[field],
    error: state.errors[field],
    describedByExtra: field === 'foreground' && result?.composited ? COMPOSITED_ID : null,
    onEdit: (text: string, commit: boolean) => dispatch({ type: 'edit', field, text, commit }),
    onLeave: () => dispatch({ type: 'leave', field }),
  })

  return (
    <main className="par-view">
      <h1 className="par-view__title">{copy.appName}</h1>

      {/* One slot above the fields, as in layout A: the invalid-link notice or the example label.
          Hidden, not removed, so the fields do not jump when it goes. */}
      {opening.notice && (
        <p className="par-view__notice" data-hidden={!state.linkNotice || undefined}>
          {linkNoticeText(state)}
        </p>
      )}
      {opening.example && (
        <p className="par-view__example" data-hidden={state.status !== 'exemplo' || undefined}>
          {copy.exampleLabel}
        </p>
      )}

      <div className="par-view__fields">
        <ColourField {...fieldProps('foreground')} />
        <button type="button" className="par-view__button par-view__invert" onClick={() => dispatch({ type: 'invert' })}>
          <span aria-hidden="true">{copy.invertIcon} </span>
          {copy.invert}
        </button>
        <ColourField {...fieldProps('background')} />
      </div>

      {result ? <Sample pair={state.pair} /> : <div className="par-view__sample par-view__sample--empty" aria-hidden="true" />}

      {/* Layout A: the ratio (or why there is none) with Copiar link beside it. One CopyLink, so its message survives a change of state. */}
      <div className="par-view__ratio-row">
        {result ? (
          <div className="par-view__ratio">
            <p className="par-view__ratio-line">
              <span className="par-view__ratio-label">{copy.ratioLabel}</span>{' '}
              <span className="par-view__ratio-value">{copy.ratioValue(result.ratioText)}</span>
            </p>
            {result.composited && (
              <p id={COMPOSITED_ID} className="par-view__hint">
                {copy.composited(toHex(result.composited))}
              </p>
            )}
          </div>
        ) : (
          <p className="par-view__no-result">{noResultMessage(state)}</p>
        )}
        <CopyLink href={shareHref(state)} disabled={!result} />
      </div>

      {/* PROTOTYPE (#26): the Correção region, dev builds only. */}
      {import.meta.env.DEV && result && <CorrecaoPrototype slot="above-table" />}
      {result && <ResultTable result={result} />}
      {import.meta.env.DEV && result && <CorrecaoPrototype slot="below-table" />}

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

const COMPOSITED_ID = 'par-composited'

function linkNoticeText(state: ParState): string {
  return state.errors.foreground && state.errors.background ? copy.linkNotice.both : copy.linkNotice.one
}

function noResultMessage(state: ParState): string {
  return copy.noResult[state.noResultField ?? 'foreground']
}

/** What the live region says after a change: the result, or why there is none, and what moved. */
function announcementFor(state: ParState, result: ParResult | null): string | null {
  // Opened from a link with an unreadable value: say so on load (nothing else is said on load).
  if (state.lastChange === null) return state.linkNotice ? `${linkNoticeText(state)} ${noResultMessage(state)}` : null
  if (!result) {
    // The reason is said too: on paste the focus stays in the field, so the error would never be read.
    const reasons = (['foreground', 'background'] as const).flatMap((f) => {
      const error = state.errors[f]
      return error ? [copy.fieldError[error]] : []
    })
    const message = [noResultMessage(state), ...new Set(reasons)].join(' ')
    return state.lastChange === 'invert' ? copy.invertedNoResult(message) : message
  }
  const parts = [copy.summary(result.ratioText, result.passed, result.total)]
  if (result.composited) parts.unshift(copy.compositedSpoken(toHex(result.composited)))
  const summary = parts.join(' ')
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
  /** Another element that describes this field (the composited colour, for a transparent foreground). */
  describedByExtra: string | null
  onEdit: (text: string, commit: boolean) => void
  onLeave: () => void
}

function ColourField({ field, text, colour, error, describedByExtra, onEdit, onLeave }: ColourFieldProps) {
  const id = `par-${field}`
  const { label, picker } = copy.field[field]
  // The error replaces the hint (it already gives the example), so it is read first and once.
  const describedBy = [error ? `${id}-error` : `${id}-hint`, describedByExtra].filter(Boolean).join(' ')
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
          // Enter means "this is my value", like leaving the field.
          onKeyDown={(e) => {
            if (e.key === 'Enter') onLeave()
          }}
          aria-invalid={error !== null}
          aria-describedby={describedBy}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
        />
        {/* With an error, the picker shows "no colour": its value cannot be empty, so a slash covers it. */}
        <span className="par-view__swatch-wrap" data-empty={error !== null || undefined}>
          <input
            type="color"
            className="par-view__swatch"
            aria-label={picker}
            value={toHex(colour).toLowerCase()}
            onChange={(e) => onEdit(e.target.value.toUpperCase(), true)}
          />
        </span>
      </div>
      {!error && (
        <p id={`${id}-hint`} className="par-view__hint">
          {copy.hexHint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="par-view__error">
          <span aria-hidden="true">{copy.errorIcon} </span>
          {copy.fieldError[error]}
        </p>
      )}
    </div>
  )
}

/**
 * Copies the current address. "Link copiado" (or the failure message) shows
 * next to the button for a few seconds in its own polite live region; a
 * repeated copy clears it first, so it is announced again.
 */
function CopyLink({ href, disabled }: { href: string; disabled: boolean }) {
  // `forHref`: a message is about the link it copied; once the pair changes, it no longer shows.
  const [message, setMessage] = useState<{
    kind: 'copied' | 'failed' | null
    shown: boolean
    copyCount: number
    forHref: string
  }>({ kind: null, shown: false, copyCount: 0, forHref: '' })
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])
  // "Link copiado" goes after a few seconds; the failure stays (it is an instruction to act on).
  useEffect(() => {
    if (!message.shown || message.kind !== 'copied') return
    const timer = setTimeout(() => setMessage((m) => ({ ...m, shown: false })), COPY_MESSAGE_MS)
    return () => clearTimeout(timer)
  }, [message.shown, message.kind, message.copyCount])

  const onCopy = async () => {
    // Emptied first, so the same words are announced again on a repeated copy.
    setMessage((m) => ({ ...m, kind: null, shown: false }))
    const copied = await navigator.clipboard.writeText(href).then(
      () => true,
      () => false,
    )
    if (!mounted.current) return
    setMessage((m) => ({ kind: copied ? 'copied' : 'failed', shown: true, copyCount: m.copyCount + 1, forHref: href }))
  }

  const shown = message.shown && message.forHref === href
  // The words stay while the text fades out; they change only on the next copy.
  const words = message.kind === 'copied' ? copy.linkCopied : message.kind === 'failed' ? copy.copyFailed : null
  return (
    <div className="par-view__share">
      <button type="button" className="par-view__button" disabled={disabled} onClick={onCopy}>
        {copy.copyLink}
      </button>
      {/* The live region is always in the accessibility tree; only its inner text appears and fades. */}
      <span className="par-view__share-live" aria-live="polite">
        <span className="par-view__share-message" data-visible={shown || undefined}>
          {words && (
            <>
              <span aria-hidden="true">{words.icon} </span>
              {words.text}
            </>
          )}
        </span>
      </span>
    </div>
  )
}

/** The address to share: this page with only the pair (or with nothing, for the untouched example). */
function shareHref(state: ParState): string {
  const url = new URL(window.location.href)
  url.search = linkSearch(state) ?? ''
  url.hash = ''
  return url.href
}

/**
 * Keeps the address bar on the current pair, replacing the history entry (so
 * Back does not step through each keystroke). The untouched example and a
 * state with no result leave the address as it is.
 */
function useLinkInAddressBar(state: ParState) {
  useEffect(() => {
    const search = linkSearch(state)
    if (search === null || search === window.location.search) return
    // Only the search changes, on the URL as it is: never rebuilt from the path, which could make
    // "//host" a cross-origin address and throw. A browser that refuses (or rate-limits) keeps the old address.
    const url = new URL(window.location.href)
    url.search = search
    // PROTOTYPE (#26): keep the prototype's own switches in the address.
    for (const k of ['variant', 'cstate']) {
      const v = new URL(window.location.href).searchParams.get(k)
      if (import.meta.env.DEV && v) url.searchParams.set(k, v)
    }
    try {
      window.history.replaceState(window.history.state, '', url)
    } catch {
      // The page keeps working; only the address bar lags behind.
    }
  }, [state])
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
