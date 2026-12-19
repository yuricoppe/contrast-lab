/**
 * Every text the interface shows, in pt-BR (docs/ux/voice.md: texts stay in
 * one place so a second language does not mean rewriting screens). The words
 * come from the spec's microcopy table (docs/specs/verificar-par-de-cores.md).
 */
import type { Direction } from './contrast/correction.ts'
import type { Criterion, Use } from './contrast/criteria.ts'
import type { Alvo, Field, FieldError } from './par/par.ts'

const decimal = (n: number) => String(n).replace('.', ',')

const FIELD_SPOKEN = { foreground: 'primeiro plano', background: 'fundo' } satisfies Record<Field, string>

/** "a cor do primeiro plano", "a cor de fundo". */
const colourOf = (field: Field) => (field === 'foreground' ? `a cor do ${FIELD_SPOKEN[field]}` : `a cor de ${FIELD_SPOKEN[field]}`)

const DIRECTION = { darker: 'Mais escura', lighter: 'Mais clara' } satisfies Record<Direction, string>

const USE_NAME = { normal: 'Texto normal', large: 'Texto grande', graphic: 'Elemento gráfico' } satisfies Record<Use, string>

export const copy = {
  appName: 'Contrast Lab',
  exampleLabel: 'Exemplo: troque as cores para verificar as suas',
  linkNotice: {
    one: 'O link tinha um valor inválido. Corrija o campo marcado.',
    both: 'O link tinha valores inválidos. Corrija os campos marcados.',
  },
  copyLink: 'Copiar link',
  linkCopied: { icon: '✓', text: 'Link copiado' },
  copyFailed: { icon: '✕', text: 'Não deu para copiar. Copie o endereço da barra do navegador.' },

  field: {
    foreground: { label: 'Cor do primeiro plano', picker: 'Escolher cor do primeiro plano' },
    background: { label: 'Cor de fundo', picker: 'Escolher cor de fundo' },
  } satisfies Record<Field, { label: string; picker: string }>,
  hexHint: 'Hex, por exemplo #1F2937',
  fieldError: {
    empty: 'Falta a cor. Use hex, por exemplo #1F2937.',
    'not-a-colour': 'Não é uma cor. Use hex, por exemplo #1F2937.',
    'transparent-background':
      'O fundo não pode ser transparente: o contraste depende do que está atrás dele. Informe a cor opaca que aparece por baixo.',
  } satisfies Record<FieldError, string>,
  errorIcon: '✕',
  /** Replaces the result table when there is no result. */
  noResult: {
    foreground: 'Sem resultado: corrija a cor do primeiro plano.',
    background: 'Sem resultado: corrija a cor de fundo.',
    both: 'Sem resultado: corrija as duas cores.',
  } satisfies Record<Field | 'both', string>,
  invert: 'Inverter cores',
  invertIcon: '⇅',

  sampleName: (foreground: string, background: string) => `Amostra: ${foreground} sobre ${background}`,
  sampleNormalText: 'Texto normal',
  sampleGraphicIcon: '★',
  sampleLargeText: 'Texto grande',

  ratioLabel: 'Razão de contraste',
  ratioValue: (ratioText: string) => `${ratioText}:1`,
  composited: (hex: string) => `Calculado com a cor resultante sobre o fundo: ${hex}`,

  table: { caption: 'Resultado por uso', use: 'Uso', aa: 'AA', aaa: 'AAA' },
  use: {
    normal: { name: USE_NAME.normal, detail: null },
    large: { name: USE_NAME.large, detail: '(a partir de 24 px, ou 18,66 px em negrito)' },
    graphic: { name: USE_NAME.graphic, detail: '(ícones, bordas, indicador de foco)' },
  } satisfies Record<Use, { name: string; detail: string | null }>,
  /** "AA: " before each verdict on narrow screens, where the column headers are hidden. */
  levelPrefix: (level: string) => `${level}: `,
  /** A verdict reads "{icon} {word} — {detail}": "✓ Passa — 1.4.3, mínimo 4,5:1". */
  verdict: {
    pass: { icon: '✓', word: 'Passa' },
    fail: { icon: '✕', word: 'Falha' },
    separator: ' — ',
    detail: (c: Criterion) => `${c.id}, mínimo ${decimal(c.minimum)}:1`,
  },
  notApplicable: 'Não se aplica',
  /** After the level prefix on narrow screens: "AAA: não se aplica". */
  notApplicableAfterLevel: 'não se aplica',

  summary: (ratioText: string, passed: number, total: number) =>
    `Razão ${ratioText} para 1. Passa em ${passed} de ${total} critérios.`,
  /** Inverting does not change the ratio, so the announcement says what moved. */
  invertedSummary: (foreground: string, background: string, summary: string) =>
    `Cores invertidas: ${foreground} sobre ${background}. ${summary}`,
  /** Inverting when there is no result: nothing to name but the move itself. */
  invertedNoResult: (message: string) => `Cores invertidas. ${message}`,
  /** Said with the summary when the foreground was transparent. */
  compositedSpoken: (hex: string) => `Calculado com ${hex}.`,

  /** The Correção region (docs/specs/corrigir-par-de-cores.md, variant A of prototype/correcao). */
  correction: {
    title: 'Correção',
    changingLabel: 'Cor que muda',
    changing: { foreground: 'Primeiro plano', background: 'Fundo' } satisfies Record<Field, string>,
    alvoLabel: 'Alvo',
    alvoName: ({ use, level }: Pick<Alvo, 'use' | 'level'>) => `${USE_NAME[use]}, ${level.toUpperCase()}`,
    alvoCriterion: (c: Criterion) => `${c.id}, mínimo ${decimal(c.minimum)}:1`,
    direction: DIRECTION,
    before: (hex: string, ratioText: string) => `Antes: ${hex}, ${ratioText}:1`,
    after: (hex: string, ratioText: string) => `Depois: ${hex}, ${ratioText}:1`,
    /** OKLCH lightness in percent, one decimal (OPEN-QUESTIONS 19). */
    lightnessChange: (before: number, after: number) => {
      const oneDecimal = (n: number) => (Math.round(n * 10) / 10).toFixed(1).replace('.', ',')
      const delta = Math.round(after * 1000) / 10 - Math.round(before * 1000) / 10
      // pt-BR: singular below 2 ("0,3 ponto", "1,5 ponto"), plural from 2 on.
      return `Luminosidade ${oneDecimal(before * 100)}% → ${oneDecimal(after * 100)}% (${delta < 0 ? '−' : '+'}${oneDecimal(Math.abs(delta))} ${Math.abs(delta) < 2 ? 'ponto' : 'pontos'})`
    },
    keepsAlpha: (alpha: number) => `Mantém a transparência de ${Math.round(alpha * 100)}%`,
    /** The swatch's name; the text beside it says whether it is before or after. */
    swatchName: (foreground: string, background: string) => `${foreground} sobre ${background}`,
    arrow: '→',
    swatchText: 'Aa',
    passes: 'O par já atinge o Alvo. Nenhuma correção necessária.',
    apply: (hex: string) => `Aplicar ${hex}`,
    /** Starts with the visible text, then says the direction and the ratio (OPEN-QUESTIONS 22). */
    applyName: (hex: string, direction: Direction, ratioText: string) =>
      `Aplicar ${hex}, ${DIRECTION[direction].toLowerCase()}, ${ratioText}:1`,
    applied: { icon: '✓', text: 'Correção aplicada' },
    undo: 'Desfazer',
    /** "Correção aplicada: #767676 no primeiro plano. {summary}", and "desfeita" on undo. */
    changeSpoken: (change: 'aplicada' | 'desfeita', hex: string, field: Field, summary: string) =>
      `Correção ${change}: ${hex} no ${FIELD_SPOKEN[field]}. ${summary}`,
    unreachable: (field: Field, minimum: number) =>
      `Mudar ${colourOf(field)} não basta: nem a mais clara nem a mais escura chega a ${decimal(minimum)}:1.`,
    unreachableBoth: (minimum: number) => `Mudar só uma das cores não basta para chegar a ${decimal(minimum)}:1. Escolha outro Alvo.`,
    /** The offer in Alvo inalcançável: correct the other colour. */
    offer: (field: Field) => `Corrigir ${colourOf(field)}`,
    /** Said when the Alvo or the colour that changes is chosen: "2 correções para texto normal, AA." */
    optionsFor: (count: number, alvo: Pick<Alvo, 'use' | 'level'>) =>
      `${count} ${count === 1 ? 'correção' : 'correções'} para ${USE_NAME[alvo.use].toLowerCase()}, ${alvo.level.toUpperCase()}.`,
    /** Why, when the background changes under a transparent foreground: the foreground mixes with every background. */
    unreachableAlphaBackground: (alpha: number) =>
      `O primeiro plano tem transparência de ${Math.round(alpha * 100)}% e se mistura a qualquer fundo, então nenhum fundo chega lá.`,
    /** Why, when the foreground is transparent: the Correção keeps its opacity. */
    unreachableAlpha: (alpha: number) => `A Correção mantém a transparência de ${Math.round(alpha * 100)}%, e com ela nenhuma cor chega lá.`,
  },

  explanationTitle: 'O que significam estes critérios',
  explanation: [
    '1.4.3 (AA) e 1.4.6 (AAA) valem para texto; 1.4.11 (AA) vale para ícones, bordas e o indicador de foco.',
    'Texto grande é a partir de 24 px, ou 18,66 px em negrito.',
    'Passa ou falha é decidido pela razão exata, sem arredondar: 4,49:1 falha num mínimo de 4,5:1.',
  ],
} as const
