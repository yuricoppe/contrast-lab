import type { Rgb, Rgba } from './contrast.ts'

export type { Rgba }

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i

/**
 * Reads a hex colour (3, 4, 6 or 8 digits, with or without `#`, any case,
 * surrounding spaces ignored). Returns null for anything else; never throws.
 */
export function readHex(input: string): Rgba | null {
  const match = HEX.exec(input.trim())
  if (!match?.[1]) return null
  const digits = match[1]
  const full = digits.length <= 4 ? [...digits].map((d) => d + d).join('') : digits
  const channel = (i: number) => parseInt(full.slice(i * 2, i * 2 + 2), 16)
  return { r: channel(0), g: channel(1), b: channel(2), a: full.length === 8 ? channel(3) / 255 : 1 }
}

/** `#RRGGBB`, upper case. */
export function toHex({ r, g, b }: Rgb): string {
  return '#' + [r, g, b].map((c) => Math.round(c).toString(16).padStart(2, '0')).join('').toUpperCase()
}

const FULL_HEX = /^#?([0-9a-f]{6}|[0-9a-f]{8})$/i

/** `#RRGGBB`, or `#RRGGBBAA` when the colour is transparent; upper case. */
export function toHexWithAlpha(colour: Rgba): string {
  return colour.a < 1 ? toHex(colour) + Math.round(colour.a * 255).toString(16).padStart(2, '0').toUpperCase() : toHex(colour)
}

/** True for a full 6- or 8-digit hex: a value someone typing has clearly finished, unlike "#1F2" on the way to "#1F2937". */
export function isFullHex(input: string): boolean {
  return FULL_HEX.test(input.trim())
}
