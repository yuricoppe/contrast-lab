/** PROTOTYPE (#5): floating bar to cycle variants (← →) and pick a state. Dev builds only. */
import { useEffect } from 'react'
import type { Evaluation } from './model.ts'

type Props = {
  variants: Record<string, string>
  current: string
  states: string[]
  currentState: string
  evaluation: Evaluation
}

function go(param: string, value: string) {
  const url = new URL(window.location.href)
  url.searchParams.set(param, value)
  window.location.replace(url)
}

export function PrototypeSwitcher({ variants, current, states, currentState, evaluation }: Props) {
  const keys = Object.keys(variants)
  const i = keys.indexOf(current)
  const prev = keys[(i - 1 + keys.length) % keys.length] ?? current
  const next = keys[(i + 1) % keys.length] ?? current

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, select, [contenteditable]')) return
      if (e.key === 'ArrowLeft') go('variant', prev)
      if (e.key === 'ArrowRight') go('variant', next)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [prev, next])

  return (
    <div className="proto-bar" role="region" aria-label="Protótipo: trocar variante e estado">
      <button type="button" onClick={() => go('variant', prev)} aria-label="Variante anterior">
        ←
      </button>
      <span>
        {current} ({variants[current]})
      </span>
      <button type="button" onClick={() => go('variant', next)} aria-label="Próxima variante">
        →
      </button>
      <label>
        Estado{' '}
        <select value={currentState} onChange={(e) => go('state', e.target.value)}>
          {states.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <code>{evaluation.kind}</code>
    </div>
  )
}
