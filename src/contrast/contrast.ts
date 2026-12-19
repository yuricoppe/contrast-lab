/**
 * WCAG 2.2 contrast: relative luminance of sRGB colours and the contrast
 * ratio between them (https://www.w3.org/TR/WCAG22/#dfn-relative-luminance,
 * https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio).
 */

/** An opaque sRGB colour, each channel 0–255. */
export type Rgb = { r: number; g: number; b: number }

/** An sRGB colour with opacity, `a` from 0 to 1. */
export type Rgba = Rgb & { a: number }

function linearise(channel: number): number {
  const c = channel / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

export function relativeLuminance({ r, g, b }: Rgb): number {
  return 0.2126 * linearise(r) + 0.7152 * linearise(g) + 0.0722 * linearise(b)
}

/** The exact, unrounded ratio from 1 to 21. Order of the two colours does not matter. */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = relativeLuminance(a)
  const lb = relativeLuminance(b)
  const [lighter, darker] = la >= lb ? [la, lb] : [lb, la]
  return (lighter + 0.05) / (darker + 0.05)
}

/**
 * What the browser shows for a transparent foreground over an opaque
 * background: source-over blending, rounded to whole 8-bit channels as it is
 * displayed. Contrast is then judged on this colour.
 */
export function composite(foreground: Rgba, background: Rgb): Rgb {
  const mix = (f: number, b: number) => Math.round(f * foreground.a + b * (1 - foreground.a))
  return { r: mix(foreground.r, background.r), g: mix(foreground.g, background.g), b: mix(foreground.b, background.b) }
}
