import { contrastRatio, type Rgb } from './contrast.ts'

/** GLOSSARY.md: Uso. */
export type Use = 'normal' | 'large' | 'graphic'

/** One WCAG 2.2 success criterion applied to one Uso at one level. */
export type Criterion = { id: '1.4.3' | '1.4.6' | '1.4.11'; minimum: number }

export type Verdict = Criterion & { passes: boolean }

export type UseResult = { use: Use; aa: Verdict; aaa: Verdict | null }

/** Minimums from WCAG 2.2 1.4.3, 1.4.6 and 1.4.11. Graphic elements have no AAA level. */
export const CRITERIA: ReadonlyArray<{ use: Use; aa: Criterion; aaa: Criterion | null }> = [
  { use: 'normal', aa: { id: '1.4.3', minimum: 4.5 }, aaa: { id: '1.4.6', minimum: 7 } },
  { use: 'large', aa: { id: '1.4.3', minimum: 3 }, aaa: { id: '1.4.6', minimum: 4.5 } },
  { use: 'graphic', aa: { id: '1.4.11', minimum: 3 }, aaa: null },
]

export type Evaluation = { ratio: number; uses: UseResult[] }

/** Judges a pair on the exact ratio: WCAG does not round, so 4.499 fails 4.5. */
export function evaluatePair(foreground: Rgb, background: Rgb): Evaluation {
  const ratio = contrastRatio(foreground, background)
  const judge = (c: Criterion): Verdict => ({ ...c, passes: ratio >= c.minimum })
  return {
    ratio,
    uses: CRITERIA.map(({ use, aa, aaa }) => ({ use, aa: judge(aa), aaa: aaa ? judge(aaa) : null })),
  }
}

/** Two decimals, truncated (never rounded), with a comma: "4,47". */
export function formatRatio(ratio: number): string {
  return (Math.floor(ratio * 100) / 100).toFixed(2).replace('.', ',')
}
