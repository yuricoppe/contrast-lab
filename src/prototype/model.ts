/**
 * PROTOTYPE (#5): throwaway logic so the layout variants show real results.
 * Not tested, not the real colour reader or state machine: #7 builds those.
 */
import { contrastRatio, type Rgb } from '../contrast/contrast.ts'

export type Rgba = Rgb & { a: number }

export function parseHex(raw: string): Rgba | null {
  const v = raw.trim().replace(/^#/, '')
  if (!/^([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v)) return null
  const full = v.length <= 4 ? [...v].map((c) => c + c).join('') : v
  const n = (i: number) => parseInt(full.slice(i, i + 2), 16)
  return { r: n(0), g: n(2), b: n(4), a: full.length === 8 ? n(6) / 255 : 1 }
}

export const toHex = ({ r, g, b }: Rgb) =>
  '#' + [r, g, b].map((c) => Math.round(c).toString(16).padStart(2, '0')).join('').toUpperCase()

export function composite(fg: Rgba, bg: Rgb): Rgb {
  return {
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
  }
}

/** Two decimals, comma, truncated (never rounded). */
export const formatRatio = (ratio: number) =>
  (Math.floor(ratio * 100) / 100).toFixed(2).replace('.', ',') + ':1'

export type Cell = { criterion: string; minimum: number; label: string } | null
export type Row = { use: string; detail: string; aa: Cell; aaa: Cell }

export const rows: Row[] = [
  {
    use: 'Texto normal',
    detail: '',
    aa: { criterion: '1.4.3', minimum: 4.5, label: '4,5:1' },
    aaa: { criterion: '1.4.6', minimum: 7, label: '7:1' },
  },
  {
    use: 'Texto grande',
    detail: 'a partir de 24 px, ou 18,66 px em negrito',
    aa: { criterion: '1.4.3', minimum: 3, label: '3:1' },
    aaa: { criterion: '1.4.6', minimum: 4.5, label: '4,5:1' },
  },
  {
    use: 'Elemento gráfico',
    detail: 'ícones, bordas, indicador de foco',
    aa: { criterion: '1.4.11', minimum: 3, label: '3:1' },
    aaa: null,
  },
]

export type Evaluation =
  | { kind: 'ok'; ratio: number; fg: Rgb; bg: Rgb; composited: Rgb | null; passed: number; total: number }
  | { kind: 'invalid'; field: 'fg' | 'bg' }
  | { kind: 'transparent-bg' }

export function evaluate(fgRaw: string, bgRaw: string): Evaluation {
  const fg = parseHex(fgRaw)
  const bg = parseHex(bgRaw)
  if (!fg) return { kind: 'invalid', field: 'fg' }
  if (!bg) return { kind: 'invalid', field: 'bg' }
  if (bg.a < 1) return { kind: 'transparent-bg' }
  const used = fg.a < 1 ? composite(fg, bg) : fg
  const ratio = contrastRatio(used, bg)
  const cells = rows.flatMap((r) => [r.aa, r.aaa]).filter((c): c is NonNullable<Cell> => c !== null)
  return {
    kind: 'ok',
    ratio,
    fg: used,
    bg,
    composited: fg.a < 1 ? used : null,
    passed: cells.filter((c) => ratio >= c.minimum).length,
    total: cells.length,
  }
}

/** The states the spec's state matrix lists, as fixtures for `?state=`. */
export const states = {
  exemplo: { fg: '#808080', bg: '#FFFFFF', example: true },
  pronto: { fg: '#3A5A40', bg: '#F2E8CF' },
  invalido: { fg: '#12', bg: '#FFFFFF', touched: true },
  'fundo-transparente': { fg: '#1F2937', bg: '#FFFFFF80' },
  alfa: { fg: '#00000099', bg: '#FFFFFF' },
  'link-invalido': { fg: '#1F2937', bg: 'zzz', touched: true, invalidLink: true },
  copiado: { fg: '#3A5A40', bg: '#F2E8CF', copied: true },
} as const

export type StateKey = keyof typeof states
