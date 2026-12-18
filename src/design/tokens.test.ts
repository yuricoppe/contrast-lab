import { describe, expect, it } from 'vitest'
import { findFailingPairs, type ContrastRequirement } from './check-contrast.ts'
import { contrastRequirements, themes, type ColorTokens } from './tokens.ts'

describe('design tokens', () => {
  it.each(Object.entries(themes))(
    'every required token pair meets its minimum in the %s theme',
    (_name, theme) => {
      expect(findFailingPairs(theme, contrastRequirements)).toEqual([])
    },
  )

  // Reference values from the WCAG 2.2 contrast formula: #595959 on #FFFFFF is
  // 7.0047:1 and #5A5A5A on #FFFFFF is 6.8969:1 (computed with an independent
  // implementation; #595959 is the commonly cited darkest grey passing AAA on white).
  it('reports a text pair just under its minimum and accepts one exactly at it', () => {
    const theme: ColorTokens = {
      background: '#FFFFFF',
      surface: '#FFFFFF',
      text: '#595959',
      textMuted: '#5A5A5A',
      border: '#000000',
      focus: '#000000',
    }
    const requirements: ContrastRequirement[] = [
      { foreground: 'text', background: 'background', minimum: 7 },
      { foreground: 'textMuted', background: 'background', minimum: 7 },
    ]

    const failures = findFailingPairs(theme, requirements)

    expect(failures.map((f) => f.foreground)).toEqual(['textMuted'])
  })
})
