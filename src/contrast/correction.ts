/**
 * The Correção (GLOSSARY.md): the colour nearest the original that reaches the
 * Alvo, changing only OKLCH lightness and keeping hue (flow F2,
 * docs/specs/corrigir-par-de-cores.md). Pure; never throws.
 *
 * OKLab is Björn Ottosson's (https://bottosson.github.io/posts/oklab/), as CSS
 * Color 4 uses it. When a lightness at the original chroma falls outside sRGB,
 * chroma is reduced only as much as needed, keeping lightness and hue
 * (OPEN-QUESTIONS 19).
 */
import { composite, contrastRatio, type Rgb, type Rgba } from './contrast.ts'

/** OKLCH: lightness 0–1, chroma ≥ 0, hue in degrees. */
export type Oklch = { l: number; c: number; h: number }

export type Direction = 'darker' | 'lighter'

export type Correction = {
  direction: Direction
  /** 8-bit channels; a corrected foreground keeps the original alpha. */
  colour: Rgba
  /** The exact ratio it reaches, judged as the browser shows it. */
  ratio: number
  /** OKLCH lightness of the original and of the corrected colour, after rounding to 8 bits. */
  lightness: { before: number; after: number }
  /** The lightness the search set: the colour is `colourAtLightness(original, target)`. */
  target: number
}

/** How far apart the lightnesses the search tries are: the spec's "one lightness step". Smaller than any step between two 8-bit greys. */
export const LIGHTNESS_STEP = 0.001

const linear = (c: number) => {
  const v = c / 255
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}
const encode = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055) * 255

export function oklch({ r, g, b }: Rgb): Oklch {
  const [R, G, B] = [linear(r), linear(g), linear(b)]
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return { l: L, c: Math.hypot(a, bb), h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360 }
}

/** Linear sRGB for an OKLCH colour, possibly outside 0–1. */
function linearRgb({ l: L, c, h }: Oklch): [number, number, number] {
  const a = c * Math.cos((h * Math.PI) / 180)
  const b = c * Math.sin((h * Math.PI) / 180)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

const EPSILON = 1e-7
const fits = (rgb: [number, number, number]) => rgb.every((v) => v >= -EPSILON && v <= 1 + EPSILON)

/**
 * The 8-bit colour with the hue of `base` at `lightness` (clamped to 0–1), at
 * the original chroma when it fits in sRGB, otherwise at the most chroma that
 * does. Alpha comes from `base`.
 */
export function colourAtLightness(base: Rgb & { a?: number }, lightness: number): Rgba {
  const { c, h } = oklch(base)
  const l = Math.min(1, Math.max(0, lightness))
  let rgb = linearRgb({ l, c, h })
  if (!fits(rgb)) {
    // Binary search on chroma: 0 always fits (a grey), c does not.
    let low = 0
    let high = c
    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2
      if (fits(linearRgb({ l, c: mid, h }))) low = mid
      else high = mid
    }
    rgb = linearRgb({ l, c: low, h })
  }
  const channel = (v: number) => Math.round(Math.min(255, Math.max(0, encode(Math.min(1, Math.max(0, v))))))
  return { r: channel(rgb[0]), g: channel(rgb[1]), b: channel(rgb[2]), a: base.a ?? 1 }
}

/**
 * The nearest foreground in each direction that reaches `minimum` over
 * `background`, nearest first; empty when none does. A transparent
 * foreground keeps its alpha and is judged composited over the background.
 */
export function correctForeground(foreground: Rgba, background: Rgb, minimum: number): Correction[] {
  return correct(foreground, (colour) => contrastRatio(colour.a < 1 ? composite(colour, background) : colour, background), minimum)
}

/**
 * The nearest background in each direction that reaches `minimum` under
 * `foreground`, nearest first; empty when none does. A transparent foreground
 * is composited again over every background tried.
 */
export function correctBackground(foreground: Rgba, background: Rgb, minimum: number): Correction[] {
  const judge = (colour: Rgba) => contrastRatio(foreground.a < 1 ? composite(foreground, colour) : foreground, colour)
  return correct({ ...background, a: 1 }, judge, minimum)
}

/**
 * Walks lightness in small steps from the original, in each direction, and
 * keeps the first colour `judge` rates at `minimum` or more. It assumes nothing
 * about how the ratio changes along the way, and ends after at most
 * 1/LIGHTNESS_STEP steps per direction.
 */
function correct(original: Rgba, judge: (colour: Rgba) => number, minimum: number): Correction[] {
  const before = oklch(original)
  const found: Correction[] = []
  for (const [direction, sign] of [
    ['darker', -1],
    ['lighter', 1],
  ] as const) {
    const steps = Math.ceil((sign < 0 ? before.l : 1 - before.l) / LIGHTNESS_STEP)
    for (let i = 1; i <= steps; i++) {
      const lightness = Math.min(1, Math.max(0, before.l + sign * i * LIGHTNESS_STEP))
      const colour = colourAtLightness(original, lightness)
      const ratio = judge(colour)
      if (ratio >= minimum) {
        found.push({ direction, colour, ratio, lightness: { before: before.l, after: oklch(colour).l }, target: lightness })
        break
      }
    }
  }
  return found.sort((x, y) => Math.abs(x.lightness.after - x.lightness.before) - Math.abs(y.lightness.after - y.lightness.before))
}
