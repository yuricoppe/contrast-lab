import { describe, expect, it } from 'vitest'
import { findFailingPairs } from './check-contrast.ts'
import { contrastRequirements, themes, type ColorTokens, type ContrastRequirement } from './tokens.ts'

describe('design tokens', () => {
  it.each(Object.entries(themes))(
    'every required token pair meets its minimum in the %s theme',
    (_name, theme) => {
      expect(findFailingPairs(theme, contrastRequirements)).toEqual([])
    },
  )

  // The spec's reference pair on #FFFFFF: #767676 (4.54:1) is the lightest grey
  // that passes 4.5:1, and #777777 (4.48:1) is the first that fails.
  it('reports a pair just under its minimum and accepts one just over it', () => {
    const theme: ColorTokens = {
      background: '#FFFFFF',
      surface: '#FFFFFF',
      text: '#767676',
      textMuted: '#777777',
      border: '#000000',
      focus: '#000000',
    }
    const requirements: ContrastRequirement[] = [
      { foreground: 'text', background: 'background', minimum: 4.5 },
      { foreground: 'textMuted', background: 'background', minimum: 4.5 },
    ]

    const failures = findFailingPairs(theme, requirements)

    expect(failures.map((f) => f.foreground)).toEqual(['textMuted'])
  })
})
