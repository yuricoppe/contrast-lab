import { contrastRatio, type Rgb } from '../contrast/contrast.ts'
import type { ColorRole, ColorTokens } from './tokens.ts'

export type ContrastRequirement = {
  foreground: ColorRole
  background: ColorRole
  minimum: number
}

export type ContrastFailure = ContrastRequirement & { ratio: number }

/** Token values are `#RRGGBB`; anything else is a mistake in the token source. */
function tokenToRgb(hex: string): Rgb {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex)
  if (!match) throw new Error(`Token colour must be #RRGGBB, got "${hex}"`)
  const [, r, g, b] = match as unknown as [string, string, string, string]
  return { r: parseInt(r, 16), g: parseInt(g, 16), b: parseInt(b, 16) }
}

/** Returns every required pair whose contrast ratio is below its minimum. */
export function findFailingPairs(
  theme: ColorTokens,
  requirements: ReadonlyArray<ContrastRequirement>,
): ContrastFailure[] {
  return requirements.flatMap((requirement) => {
    const ratio = contrastRatio(
      tokenToRgb(theme[requirement.foreground]),
      tokenToRgb(theme[requirement.background]),
    )
    // WCAG compares the exact value: 6.99 fails a 7:1 minimum.
    return ratio >= requirement.minimum ? [] : [{ ...requirement, ratio }]
  })
}
