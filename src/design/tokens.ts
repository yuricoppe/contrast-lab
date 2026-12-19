/**
 * Source of truth for Contrast Lab's design tokens. `pnpm tokens` turns this
 * file into the CSS custom properties the interface uses; that generated file
 * is never edited by hand. Only neutral colours (principle 4 in docs/ux).
 */

export type ColorRole = 'background' | 'surface' | 'text' | 'textMuted' | 'border' | 'focus'

/** Each value is a 6-digit hex colour, `#RRGGBB`. */
export type ColorTokens = Record<ColorRole, string>

/** A pair of colour roles the interface uses together, and the ratio it must reach. */
export type ContrastRequirement = {
  foreground: ColorRole
  background: ColorRole
  minimum: number
}

export const themes: Record<'light' | 'dark', ColorTokens> = {
  light: {
    background: '#FFFFFF',
    surface: '#F4F4F4',
    text: '#1A1A1A',
    textMuted: '#474747',
    border: '#767676',
    focus: '#1A1A1A',
  },
  dark: {
    background: '#121212',
    surface: '#1F1F1F',
    text: '#F2F2F2',
    textMuted: '#C2C2C2',
    border: '#8C8C8C',
    focus: '#F2F2F2',
  },
}

/**
 * Pairs the interface is allowed to use, with the minimum each must reach in
 * every theme: text at 7:1 (principle 5), controls and focus at 3:1.
 */
export const contrastRequirements: ReadonlyArray<ContrastRequirement> = [
  { foreground: 'text', background: 'background', minimum: 7 },
  { foreground: 'text', background: 'surface', minimum: 7 },
  { foreground: 'textMuted', background: 'background', minimum: 7 },
  { foreground: 'textMuted', background: 'surface', minimum: 7 },
  { foreground: 'border', background: 'background', minimum: 3 },
  { foreground: 'border', background: 'surface', minimum: 3 },
  { foreground: 'focus', background: 'background', minimum: 3 },
  { foreground: 'focus', background: 'surface', minimum: 3 },
]

/** Spacing in multiples of 4 px. */
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 6: 24, 8: 32, 12: 48 } as const

/** System font, 16 px body, 1.25 scale. */
export const typography = {
  fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  /** For colour values the person types, so digits line up. */
  fontFamilyMono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  weight: { regular: 400, strong: 600, bold: 700 },
  size: { small: 12.8, body: 16, large: 20, xlarge: 25, xxlarge: 31.25 },
  lineHeight: { body: 1.5, heading: 1.2 },
} as const

/** Widest the content column grows, in px. */
export const layout = { contentMaxWidth: 1024 } as const

/** Shapes, in px. Controls are 48 px tall: targets well above 24 px (principle 2). */
export const shape = { radius: 4, borderThin: 1, borderThick: 2, controlSize: 48 } as const

/** The one motion in the product (the "Link copiado" and "Correção aplicada" confirmations), in ms; off with reduced motion. */
export const motion = { duration: 200 } as const

/** Focus indicator: solid outline, offset from the control. */
export const focusRing = { width: 2, offset: 2 } as const
