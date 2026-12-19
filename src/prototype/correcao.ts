/**
 * PROTOTYPE (#26), throwaway: canned data for the Correção region, one entry per state.
 * Values were computed with a scratch OKLCH search (lightness only, chroma reduced to fit sRGB,
 * 8-bit rounding, exact-ratio check), so the numbers are real for each pair; the region does not
 * compute anything. Each state opens its own pair through the link so the page above matches.
 */
export type Alvo = 'normal-aa' | 'normal-aaa' | 'large-aa' | 'large-aaa' | 'graphic-aa'

export const ALVOS: Record<Alvo, { label: string; minimum: string }> = {
  'normal-aa': { label: 'Texto normal, AA (1.4.3, mínimo 4,5:1)', minimum: '4,5:1' },
  'normal-aaa': { label: 'Texto normal, AAA (1.4.6, mínimo 7:1)', minimum: '7:1' },
  'large-aa': { label: 'Texto grande, AA (1.4.3, mínimo 3:1)', minimum: '3:1' },
  'large-aaa': { label: 'Texto grande, AAA (1.4.6, mínimo 4,5:1)', minimum: '4,5:1' },
  'graphic-aa': { label: 'Elemento gráfico, AA (1.4.11, mínimo 3:1)', minimum: '3:1' },
}

export type Option = {
  direction: 'Mais escura' | 'Mais clara'
  /** 6 digits, or 8 with the kept transparency. */
  hex: string
  ratio: string
  lightnessBefore: number
  lightnessAfter: number
}

export type CorrecaoState = {
  key: string
  name: string
  fg: string
  bg: string
  field: 'foreground' | 'background'
  alvo: Alvo
  kind: 'passa' | 'com' | 'inalcancavel' | 'ambas' | 'aplicada'
  before: { hex: string; ratio: string }
  options: Option[]
  /** Kept alpha, in percent, when the foreground is transparent. */
  alpha?: number
  /** Alvo inalcançável for the chosen colour: the other colour reaches it. */
  offer?: Option & { field: 'foreground' | 'background' }
  /** After applying: what Desfazer restores. */
  undo?: { field: 'foreground' | 'background'; hex: string }
}

export const STATES: CorrecaoState[] = [
  {
    key: 'uma',
    name: 'Com Correção, uma opção (Exemplo)',
    fg: '808080',
    bg: 'FFFFFF',
    field: 'foreground',
    alvo: 'normal-aa',
    kind: 'com',
    before: { hex: '#808080', ratio: '3,94' },
    options: [{ direction: 'Mais escura', hex: '#767676', ratio: '4,54', lightnessBefore: 60, lightnessAfter: 57 }],
  },
  {
    key: 'duas',
    name: 'Com Correção, duas opções',
    fg: '7A8CA0',
    bg: '4B6584',
    field: 'foreground',
    alvo: 'large-aa',
    kind: 'com',
    before: { hex: '#7A8CA0', ratio: '1,74' },
    options: [
      { direction: 'Mais clara', hex: '#A7BACF', ratio: '3,02', lightnessBefore: 63, lightnessAfter: 78 },
      { direction: 'Mais escura', hex: '#091727', ratio: '3,00', lightnessBefore: 63, lightnessAfter: 20 },
    ],
  },
  {
    key: 'passa',
    name: 'Passa no Alvo',
    fg: '1F2937',
    bg: 'FFFFFF',
    field: 'foreground',
    alvo: 'normal-aa',
    kind: 'passa',
    before: { hex: '#1F2937', ratio: '14,67' },
    options: [],
  },
  {
    key: 'inalcancavel',
    name: 'Alvo inalcançável, só a cor escolhida',
    fg: '1E293B',
    bg: '3B82F6',
    field: 'foreground',
    alvo: 'normal-aaa',
    kind: 'inalcancavel',
    before: { hex: '#1E293B', ratio: '3,97' },
    options: [],
    offer: { field: 'background', direction: 'Mais clara', hex: '#87B5FF', ratio: '7,02', lightnessBefore: 62, lightnessAfter: 77 },
  },
  {
    key: 'ambas',
    name: 'Alvo inalcançável, as duas cores',
    fg: '3B82F6',
    bg: '8B5CF6',
    field: 'foreground',
    alvo: 'normal-aaa',
    kind: 'ambas',
    before: { hex: '#3B82F6', ratio: '1,15' },
    options: [],
  },
  {
    key: 'aplicada',
    name: 'Logo após aplicar (Desfazer)',
    fg: '767676',
    bg: 'FFFFFF',
    field: 'foreground',
    alvo: 'normal-aa',
    kind: 'aplicada',
    before: { hex: '#767676', ratio: '4,54' },
    options: [],
    undo: { field: 'foreground', hex: '#808080' },
  },
  {
    key: 'alfa',
    name: 'Primeiro plano com transparência',
    fg: '6B7280B3',
    bg: 'FFFFFF',
    field: 'foreground',
    alvo: 'normal-aa',
    kind: 'com',
    before: { hex: '#6B7280B3', ratio: '2,75' },
    alpha: 70,
    options: [{ direction: 'Mais escura', hex: '#363D49B3', ratio: '4,50', lightnessBefore: 55, lightnessAfter: 36 }],
  },
]

export const fieldName = (f: 'foreground' | 'background') => (f === 'foreground' ? 'primeiro plano' : 'fundo')
export const fieldPhrase = (f: 'foreground' | 'background') => (f === 'foreground' ? 'a cor do primeiro plano' : 'a cor de fundo')
export const change = (o: Option) => {
  const d = o.lightnessAfter - o.lightnessBefore
  return `Luminosidade ${o.lightnessBefore}% → ${o.lightnessAfter}% (${d > 0 ? '+' : '−'}${Math.abs(d)} pontos)`
}
export const sentido = (o: Option) => o.direction.toLowerCase()
