import { contrastRatio, type Rgb } from '../contrast/contrast.ts'
import type { ColorTokens, ContrastRequirement } from './tokens.ts'

export type ContrastFailure = ContrastRequirement & { ratio: number }

/** Token values are `#RRGGBB`; anything else is a mistake in the token source. */
function tokenToRgb(hex: string): Rgb {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`Token colour must be #RRGGBB, got "${hex}"`)
  const channel = (start: number) => parseInt(hex.slice(start, start + 2), 16)
  return { r: channel(1), g: channel(3), b: channel(5) }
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
    // WCAG compares the exact value: 4.49 fails a 4.5:1 minimum.
    return ratio >= requirement.minimum ? [] : [{ ...requirement, ratio }]
  })
}
