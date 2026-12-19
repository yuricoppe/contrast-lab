/**
 * PROTOTYPE (#26), throwaway, dev builds only: three structurally different Correção regions inside
 * layout A of the Par view. Switch with ?variant=A|B|C and ?cstate=<state> (or the floating bar, ← →).
 * No tests, no logic: canned data from correcao.ts. Copy from docs/specs/corrigir-par-de-cores.md.
 *
 *   A  Cartões abaixo da tabela: controls in a row, one card per option with before/after swatches.
 *   B  Frase e lista abaixo da tabela: controls read as one sentence, options as compact rows.
 *   C  Comparação acima da tabela: the region comes right after the ratio, full-size samples per option.
 */
import { useEffect } from 'react'
import { ALVOS, STATES, change, fieldName, fieldPhrase, sentido, type Alvo, type CorrecaoState, type Option } from './correcao.ts'
import './prototype.css'

const VARIANTS = { A: 'Cartões abaixo da tabela', B: 'Frase e lista abaixo da tabela', C: 'Comparação acima da tabela' } as const
type Variant = keyof typeof VARIANTS

function read() {
  const p = new URLSearchParams(window.location.search)
  const v = (p.get('variant') ?? 'A') as Variant
  const s = STATES.find((x) => x.key === p.get('cstate')) ?? STATES[0]!
  return { variant: v in VARIANTS ? v : 'A', state: s }
}

/** Mounted twice in the Par view: C renders above the table, A and B below it. */
export function CorrecaoPrototype({ slot }: { slot: 'above-table' | 'below-table' }) {
  const { variant, state } = read()
  const here = variant === 'C' ? 'above-table' : 'below-table'
  if (slot !== here) return null
  return (
    <>
      {variant === 'A' && <VariantA s={state} />}
      {variant === 'B' && <VariantB s={state} />}
      {variant === 'C' && <VariantC s={state} />}
      <Switcher variant={variant} state={state} />
    </>
  )
}

/* ---------- shared bits (small on purpose: each variant owns its layout) ---------- */

function pairOf(s: CorrecaoState, field: 'foreground' | 'background', hex: string) {
  return field === 'foreground' ? { fg: hex, bg: `#${s.bg}` } : { fg: `#${s.fg}`, bg: hex }
}

function Swatch({ fg, bg, label, big }: { fg: string; bg: string; label: string; big?: boolean }) {
  return (
    <span role="img" aria-label={`${label}: ${fg} sobre ${bg}`} className={big ? 'pc-sample' : 'pc-swatch'} style={{ color: fg, backgroundColor: bg }}>
      {big ? (
        <>
          <span>Texto normal</span> <span className="pc-sample__large">Texto grande</span> <span className="pc-sample__graphic">★</span>
        </>
      ) : (
        'Aa'
      )}
    </span>
  )
}

function Controls({ s, sentence }: { s: CorrecaoState; sentence?: boolean }) {
  const radios = (
    <>
      <label className="pc-radio">
        <input type="radio" name="cor-que-muda" defaultChecked={s.field === 'foreground'} /> Primeiro plano
      </label>
      <label className="pc-radio">
        <input type="radio" name="cor-que-muda" defaultChecked={s.field === 'background'} /> Fundo
      </label>
    </>
  )
  const select = (
    <select className="pc-select" id="pc-alvo" defaultValue={s.alvo}>
      {(Object.keys(ALVOS) as Alvo[]).map((k) => (
        <option key={k} value={k}>
          {ALVOS[k].label}
        </option>
      ))}
    </select>
  )
  if (sentence)
    return (
      <div className="pc-sentence">
        <fieldset className="pc-fieldset pc-fieldset--inline">
          <legend>Cor que muda</legend>
          {radios}
        </fieldset>
        <span className="pc-sentence__join">para atingir o</span>
        <label className="pc-inline-label" htmlFor="pc-alvo">
          Alvo
        </label>
        {select}
      </div>
    )
  return (
    <div className="pc-controls">
      <fieldset className="pc-fieldset">
        <legend>Cor que muda</legend>
        <div className="pc-radios">{radios}</div>
      </fieldset>
      <div className="pc-field">
        <label htmlFor="pc-alvo">Alvo</label>
        {select}
      </div>
    </div>
  )
}

function ApplyButton({ o, s }: { o: Option; s: CorrecaoState }) {
  return (
    <button type="button" className="par-view__button" aria-label={`Aplicar ${o.hex}, ${sentido(o)}, ${o.ratio}:1`} data-field={s.field}>
      Aplicar {o.hex}
    </button>
  )
}

function Message({ s }: { s: CorrecaoState }) {
  const min = ALVOS[s.alvo].minimum
  if (s.kind === 'passa' || s.kind === 'aplicada') return <p className="pc-message">O par já atinge o Alvo. Nenhuma correção necessária.</p>
  if (s.kind === 'ambas') return <p className="pc-message">Mudar só uma das cores não basta para chegar a {min}. Escolha outro Alvo.</p>
  if (s.kind === 'inalcancavel' && s.offer)
    return (
      <div className="pc-message pc-message--offer">
        <p>
          Mudar {fieldPhrase(s.field)} não basta: nem a mais clara nem a mais escura chega a {min}.
        </p>
        <button type="button" className="par-view__button">
          Corrigir {fieldPhrase(s.offer.field)}
        </button>
      </div>
    )
  return null
}

function Applied({ s }: { s: CorrecaoState }) {
  if (s.kind !== 'aplicada' || !s.undo) return null
  return (
    <div className="pc-applied">
      <p className="pc-confirm">
        <span aria-hidden="true">✓ </span>Correção aplicada
      </p>
      <button type="button" className="par-view__button">
        Desfazer
      </button>
    </div>
  )
}

const Alpha = ({ s }: { s: CorrecaoState }) => (s.alpha ? <p className="pc-note">Mantém a transparência de {s.alpha}%</p> : null)

/* ---------- A: cards below the table ---------- */

function VariantA({ s }: { s: CorrecaoState }) {
  return (
    <section className="pc-region" aria-labelledby="pc-title">
      <div className="pc-head">
        <h2 id="pc-title" className="pc-title">
          Correção
        </h2>
        <Applied s={s} />
      </div>
      <Controls s={s} />
      <Message s={s} />
      {s.options.length > 0 && (
        <div className="va-cards">
          {s.options.map((o) => {
            const before = pairOf(s, s.field, s.before.hex)
            const after = pairOf(s, s.field, o.hex)
            return (
              <article key={o.hex} className="va-card">
                <h3 className="va-card__title">{o.direction}</h3>
                <div className="va-card__swatches">
                  <div>
                    <Swatch {...before} label="Antes" />
                    <p className="pc-line">
                      Antes: {s.before.hex}, {s.before.ratio}:1
                    </p>
                  </div>
                  <span aria-hidden="true" className="va-card__arrow">
                    →
                  </span>
                  <div>
                    <Swatch {...after} label="Depois" />
                    <p className="pc-line">
                      Depois: {o.hex}, {o.ratio}:1
                    </p>
                  </div>
                </div>
                <p className="pc-line pc-muted">{change(o)}</p>
                <Alpha s={s} />
                <ApplyButton o={o} s={s} />
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

/* ---------- B: sentence and list below the table ---------- */

function VariantB({ s }: { s: CorrecaoState }) {
  return (
    <section className="pc-region vb-region" aria-labelledby="pc-title">
      <div className="pc-head">
        <h2 id="pc-title" className="pc-title">
          Correção
        </h2>
        <Applied s={s} />
      </div>
      <Controls s={s} sentence />
      <Message s={s} />
      {s.options.length > 0 && (
        <>
          <p className="pc-line">
            Antes: <Swatch {...pairOf(s, s.field, s.before.hex)} label="Antes" /> {s.before.hex}, {s.before.ratio}:1
          </p>
          <ul className="vb-list">
            {s.options.map((o) => (
              <li key={o.hex} className="vb-row">
                <Swatch {...pairOf(s, s.field, o.hex)} label="Depois" />
                <div className="vb-row__text">
                  <p className="pc-line">
                    <strong>{o.direction}</strong>: {o.hex}, {o.ratio}:1
                  </p>
                  <p className="pc-line pc-muted">
                    {change(o)}
                    {s.alpha ? `. Mantém a transparência de ${s.alpha}%` : ''}
                  </p>
                </div>
                <ApplyButton o={o} s={s} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

/* ---------- C: comparison above the table ---------- */

function VariantC({ s }: { s: CorrecaoState }) {
  const before = pairOf(s, s.field, s.before.hex)
  return (
    <section className="pc-region vc-region" aria-labelledby="pc-title">
      <div className="pc-head">
        <h2 id="pc-title" className="pc-title">
          Correção
        </h2>
        <Applied s={s} />
      </div>
      <Controls s={s} />
      <Message s={s} />
      {s.options.length > 0 && (
        <div className="vc-compare">
          <figure className="vc-col">
            <figcaption className="pc-line">
              <strong>Antes</strong>: {s.before.hex}, {s.before.ratio}:1
            </figcaption>
            <Swatch {...before} label="Antes" big />
          </figure>
          {s.options.map((o) => (
            <figure key={o.hex} className="vc-col">
              <figcaption className="pc-line">
                <strong>{o.direction}</strong>: {o.hex}, {o.ratio}:1
              </figcaption>
              <Swatch {...pairOf(s, s.field, o.hex)} label="Depois" big />
              <p className="pc-line pc-muted">{change(o)}</p>
              <Alpha s={s} />
              <ApplyButton o={o} s={s} />
            </figure>
          ))}
        </div>
      )}
    </section>
  )
}

/* ---------- floating bar ---------- */

function go(params: Record<string, string>) {
  const url = new URL(window.location.href)
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
  window.location.replace(url)
}

function Switcher({ variant, state }: { variant: Variant; state: CorrecaoState }) {
  const keys = Object.keys(VARIANTS) as Variant[]
  const i = keys.indexOf(variant)
  const prev = keys[(i - 1 + keys.length) % keys.length]!
  const next = keys[(i + 1) % keys.length]!
  const open = (s: CorrecaoState) => go({ cstate: s.key, fg: s.fg, bg: s.bg })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select, [contenteditable]')) return
      if (e.key === 'ArrowLeft') go({ variant: prev })
      if (e.key === 'ArrowRight') go({ variant: next })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [prev, next])

  // The page above must show this state's pair: fix the link on first load.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    if (p.get('fg') !== state.fg || p.get('bg') !== state.bg) open(state)
  }, [state])

  return (
    <div className="proto-bar" role="region" aria-label="Protótipo: trocar variante e estado">
      <button type="button" onClick={() => go({ variant: prev })} aria-label="Variante anterior">
        ←
      </button>
      <span>
        {variant} ({VARIANTS[variant]})
      </span>
      <button type="button" onClick={() => go({ variant: next })} aria-label="Próxima variante">
        →
      </button>
      <label>
        Estado{' '}
        <select value={state.key} onChange={(e) => open(STATES.find((x) => x.key === e.target.value)!)}>
          {STATES.map((s) => (
            <option key={s.key} value={s.key}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      <code>
        {fieldName(state.field)} · {state.alvo} · {state.kind}
      </code>
    </div>
  )
}
