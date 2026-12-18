/**
 * PROTOTYPE (#5): three radically different layouts of the Par view,
 * switchable with ?variant=A|B|C and ?state=<state> (see model.ts).
 * Lives only on the prototype/par-layout branch; never merged.
 *
 * A - Coluna única: campos, amostra, razão e tabela empilhados.
 * B - Painel lateral: campos e razão num painel; amostra grande e tabela ao lado.
 * C - Amostra por uso: barra compacta de campos; cada linha da tabela mostra
 *     sua própria amostra (texto normal, texto grande, elemento gráfico).
 */
import { useState, type ReactNode } from 'react'
import { evaluate, formatRatio, rows, states, toHex, type Evaluation, type StateKey } from './model.ts'
import { PrototypeSwitcher } from './PrototypeSwitcher.tsx'
import './prototype.css'

type Pair = { fg: string; bg: string }
type Ui = {
  pair: Pair
  setPair: (p: Pair) => void
  touched: { fg: boolean; bg: boolean }
  touch: (f: 'fg' | 'bg') => void
  ev: Evaluation
  example: boolean
  invalidLink: boolean
  copied: boolean
  copy: () => void
  invert: () => void
}

const variants = { A: 'Coluna única', B: 'Painel lateral', C: 'Amostra por uso' } as const
type VariantKey = keyof typeof variants

function useUi(stateKey: StateKey): Ui {
  const fixture = states[stateKey]
  const [pair, setPairRaw] = useState<Pair>({ fg: fixture.fg, bg: fixture.bg })
  const [touched, setTouched] = useState({ fg: 'touched' in fixture, bg: 'touched' in fixture })
  const [example, setExample] = useState('example' in fixture)
  const [copied, setCopied] = useState('copied' in fixture)
  // Switching state reloads the page (PrototypeSwitcher), so the fixture is read once.
  const setPair = (p: Pair) => {
    setPairRaw(p)
    setExample(false)
    setCopied(false)
  }
  return {
    pair,
    setPair,
    touched,
    touch: (f) => setTouched((t) => ({ ...t, [f]: true })),
    ev: evaluate(pair.fg, pair.bg),
    example,
    invalidLink: 'invalidLink' in fixture,
    copied,
    copy: () => setCopied(true),
    invert: () => setPair({ fg: pair.bg, bg: pair.fg }),
  }
}

/* ---------- small pieces the variants may use ---------- */

const errorText = 'Não é uma cor. Use hex, por exemplo #1F2937.'
const transparentText =
  'O fundo não pode ser transparente: o contraste depende do que está atrás dele. Informe a cor opaca que aparece por baixo.'

function ColourField({ ui, field, compact }: { ui: Ui; field: 'fg' | 'bg'; compact?: boolean }) {
  const label = field === 'fg' ? 'Cor do primeiro plano' : 'Cor de fundo'
  const id = `p-${field}`
  const value = ui.pair[field]
  const invalid = ui.touched[field] && ui.ev.kind === 'invalid' && ui.ev.field === field
  const transparent = field === 'bg' && ui.ev.kind === 'transparent-bg'
  const swatch = invalid || transparent ? null : value
  return (
    <div className={`p-field ${compact ? 'p-field--compact' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <div className="p-field__row">
        <input
          id={id}
          value={value}
          aria-invalid={invalid || transparent}
          aria-describedby={`${id}-hint${invalid || transparent ? ` ${id}-err` : ''}`}
          onChange={(e) => ui.setPair({ ...ui.pair, [field]: e.target.value })}
          onBlur={() => ui.touch(field)}
          spellCheck={false}
          autoComplete="off"
        />
        <input
          type="color"
          className="p-swatch"
          aria-label={field === 'fg' ? 'Escolher cor do primeiro plano' : 'Escolher cor de fundo'}
          value={swatch && /^#?[0-9a-f]{6}$/i.test(swatch.replace('#', '')) ? '#' + swatch.replace('#', '') : '#000000'}
          onChange={(e) => ui.setPair({ ...ui.pair, [field]: e.target.value.toUpperCase() })}
        />
      </div>
      {!compact && (
        <p id={`${id}-hint`} className="p-hint">
          Hex, por exemplo #1F2937
        </p>
      )}
      {compact && <span id={`${id}-hint`} hidden />}
      {invalid && (
        <p id={`${id}-err`} className="p-error">
          <span aria-hidden="true">✕ </span>
          {errorText}
        </p>
      )}
      {transparent && (
        <p id={`${id}-err`} className="p-error">
          <span aria-hidden="true">✕ </span>
          {transparentText}
        </p>
      )}
    </div>
  )
}

function InvertButton({ ui }: { ui: Ui }) {
  return (
    <button type="button" className="p-button" onClick={ui.invert}>
      <span aria-hidden="true">⇅ </span>Inverter cores
    </button>
  )
}

function CopyLink({ ui }: { ui: Ui }) {
  return (
    <span className="p-copy">
      <button type="button" className="p-button" onClick={ui.copy} disabled={ui.ev.kind !== 'ok'}>
        Copiar link
      </button>
      {ui.copied && <span className="p-confirm">Link copiado</span>}
    </span>
  )
}

function Notices({ ui }: { ui: Ui }) {
  return (
    <>
      {ui.invalidLink && (
        <p className="p-notice" role="status">
          O link tinha um valor inválido. Corrija o campo marcado.
        </p>
      )}
      {ui.example && <p className="p-example">Exemplo: troque as cores para verificar as suas</p>}
    </>
  )
}

function Verdict({ ok, criterion, label }: { ok: boolean; criterion: string; label: string }) {
  return (
    <span className={`p-verdict ${ok ? 'is-pass' : 'is-fail'}`}>
      <span aria-hidden="true">{ok ? '✓' : '✕'} </span>
      <strong>{ok ? 'Passa' : 'Falha'}</strong> — {criterion}, mínimo {label}
    </span>
  )
}

function NoResult({ ui }: { ui: Ui }) {
  if (ui.ev.kind === 'invalid')
    return (
      <p className="p-noresult">
        Sem resultado: corrija a {ui.ev.field === 'fg' ? 'cor do primeiro plano' : 'cor de fundo'}.
      </p>
    )
  return <p className="p-noresult">Sem resultado: o fundo não pode ser transparente.</p>
}

function Ratio({ ui, big }: { ui: Ui; big?: boolean }) {
  if (ui.ev.kind !== 'ok') return null
  return (
    <div className={big ? 'p-ratio p-ratio--big' : 'p-ratio'}>
      <span className="p-ratio__label">Razão de contraste</span>
      <span className="p-ratio__value">{formatRatio(ui.ev.ratio)}</span>
      {ui.ev.composited && (
        <span className="p-hint">Calculado com a cor resultante sobre o fundo: {toHex(ui.ev.composited)}</span>
      )}
    </div>
  )
}

function Sample({ ui, tall }: { ui: Ui; tall?: boolean }) {
  if (ui.ev.kind !== 'ok') return <div className={`p-sample p-sample--empty ${tall ? 'p-sample--tall' : ''}`} />
  const fg = toHex(ui.ev.fg)
  const bg = toHex(ui.ev.bg)
  return (
    <div
      className={`p-sample ${tall ? 'p-sample--tall' : ''}`}
      style={{ background: bg, color: fg }}
      aria-label={`Amostra: ${fg} sobre ${bg}`}
      role="img"
    >
      <span className="p-sample__normal">Texto normal de exemplo</span>
      <span className="p-sample__large">Texto grande</span>
      <span className="p-sample__graphic" style={{ borderColor: fg }}>
        <span aria-hidden="true">★</span>
      </span>
    </div>
  )
}

function ResultTable({ ui, withSamples }: { ui: Ui; withSamples?: boolean }) {
  if (ui.ev.kind !== 'ok') return <NoResult ui={ui} />
  const { ratio } = ui.ev
  const fg = toHex(ui.ev.fg)
  const bg = toHex(ui.ev.bg)
  return (
    <table className="p-table">
      <caption>Resultado por uso</caption>
      <thead>
        <tr>
          <th scope="col">Uso</th>
          {withSamples && <th scope="col">Amostra</th>}
          <th scope="col">AA</th>
          <th scope="col">AAA</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.use}>
            <th scope="row">
              {r.use}
              {r.detail && <span className="p-hint"> ({r.detail})</span>}
            </th>
            {withSamples && (
              <td>
                <span className="p-rowsample" style={{ background: bg, color: fg, borderColor: fg }}>
                  {r.use === 'Texto normal' && <span style={{ fontSize: '1rem' }}>Aa texto</span>}
                  {r.use === 'Texto grande' && <span style={{ fontSize: '1.5rem' }}>Aa texto</span>}
                  {r.use === 'Elemento gráfico' && (
                    <span className="p-rowsample__graphic" style={{ borderColor: fg }}>
                      <span aria-hidden="true">★</span>
                    </span>
                  )}
                </span>
              </td>
            )}
            {[r.aa, r.aaa].map((c, i) => (
              <td key={i}>
                {c ? <Verdict ok={ratio >= c.minimum} criterion={c.criterion} label={c.label} /> : 'Não se aplica'}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Explanation() {
  return (
    <details className="p-details">
      <summary>O que significam estes critérios</summary>
      <p>
        1.4.3 (AA) e 1.4.6 (AAA) valem para texto; 1.4.11 (AA) vale para ícones, bordas e o indicador de foco.
        Texto grande é a partir de 24 px, ou 18,66 px em negrito.
      </p>
    </details>
  )
}

function Live({ ui }: { ui: Ui }) {
  const text =
    ui.ev.kind === 'ok'
      ? `Razão ${formatRatio(ui.ev.ratio).replace(':1', '').replace(',', ',')} para 1. Passa em ${ui.ev.passed} de ${ui.ev.total} critérios.`
      : ''
  return (
    <p className="p-live" aria-live="polite">
      {text}
    </p>
  )
}

function Shell({ children, className }: { children: ReactNode; className: string }) {
  return (
    <main className={`p-shell ${className}`}>
      <h1 className="p-title">Contrast Lab</h1>
      {children}
    </main>
  )
}

/* ---------- the three variants ---------- */

function VariantA({ ui }: { ui: Ui }) {
  return (
    <Shell className="va">
      <Notices ui={ui} />
      <div className="va-fields">
        <ColourField ui={ui} field="fg" />
        <InvertButton ui={ui} />
        <ColourField ui={ui} field="bg" />
      </div>
      <Sample ui={ui} />
      <div className="va-ratio-row">
        <Ratio ui={ui} big />
        <CopyLink ui={ui} />
      </div>
      <ResultTable ui={ui} />
      <Explanation />
      <Live ui={ui} />
    </Shell>
  )
}

function VariantB({ ui }: { ui: Ui }) {
  return (
    <Shell className="vb">
      <Notices ui={ui} />
      <div className="vb-grid">
        <aside className="vb-panel" aria-label="Cores e razão">
          <ColourField ui={ui} field="fg" />
          <ColourField ui={ui} field="bg" />
          <InvertButton ui={ui} />
          <Ratio ui={ui} big />
          <CopyLink ui={ui} />
        </aside>
        <div className="vb-main">
          <Sample ui={ui} tall />
          <ResultTable ui={ui} />
          <Explanation />
        </div>
      </div>
      <Live ui={ui} />
    </Shell>
  )
}

function VariantC({ ui }: { ui: Ui }) {
  return (
    <Shell className="vc">
      <div className="vc-bar">
        <ColourField ui={ui} field="fg" compact />
        <InvertButton ui={ui} />
        <ColourField ui={ui} field="bg" compact />
        <CopyLink ui={ui} />
      </div>
      <Notices ui={ui} />
      {ui.ev.kind === 'ok' && (
        <p className="vc-summary">
          <span className="p-ratio__value">{formatRatio(ui.ev.ratio)}</span> · passa em {ui.ev.passed} de{' '}
          {ui.ev.total} critérios
          {ui.ev.composited && (
            <span className="p-hint"> · calculado com {toHex(ui.ev.composited)} (cor resultante sobre o fundo)</span>
          )}
        </p>
      )}
      <ResultTable ui={ui} withSamples />
      <Explanation />
      <Live ui={ui} />
    </Shell>
  )
}

const components = { A: VariantA, B: VariantB, C: VariantC }

export function ParPrototype() {
  const params = new URLSearchParams(window.location.search)
  const variant = (params.get('variant') ?? 'A') as VariantKey
  const stateKey = (params.get('state') ?? 'exemplo') as StateKey
  const safeVariant: VariantKey = variant in variants ? variant : 'A'
  const safeState: StateKey = stateKey in states ? stateKey : 'exemplo'
  const ui = useUi(safeState)
  const Variant = components[safeVariant]
  return (
    <>
      <Variant ui={ui} />
      <PrototypeSwitcher
        variants={variants}
        current={safeVariant}
        states={Object.keys(states)}
        currentState={safeState}
        evaluation={ui.ev}
      />
    </>
  )
}
