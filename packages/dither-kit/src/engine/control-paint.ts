// The controls' canvas paints: what a toggle, a checkbox, a switch, a
// slider, a radio and a rating print on their cell grids, and the rating's
// reading of a pointer and a key. Framework-free: every layer's control
// sizes its canvas and hands it here.

import { labelPaint, type LabelPaint } from "./label-fill"
import type { Rgb } from "./palette"
import { BAYER4, clamp01, xorshift32 } from "./pixel"
import { cellCanvas } from "./raster"

/** A toggle's fill inside its 1px border: its 18px line and 6px above and
 * below it. */
export const TOGGLE_HEIGHT = 30

/** DitherBadge's rest gradient fill behind the pressed label (the engine's
 * `labelPaint` at its `labelFill` tone): the hue laid over the page with the
 * density as alpha (a pastel on light, a glow on dark), so the theme's own
 * ink reads on it. Shared by the toggle and the toggle group. */
export const togglePaint =
  (fill: Rgb, matrix: number[][] = BAYER4) =>
  (rows: number): LabelPaint[] => [labelPaint(fill, "gradient", "straight", matrix, rows)]

// Chunky pixel checkmark on the 8x8 cell grid (size-4 box at CELL=2).
/** The checkmark's near-white ink. */
const MARK_INK: Rgb = [245, 245, 248]
const MARK: Array<[number, number]> = [
  [1, 3],
  [1, 4],
  [2, 4],
  [2, 5],
  [3, 5],
  [3, 6],
  [4, 4],
  [4, 5],
  [5, 3],
  [5, 4],
  [6, 2],
  [6, 3],
]

/** Paint the checkbox — a 1px border when unchecked, a dithered fill with a
 * near-white pixel checkmark when checked. */
export function paintCheckbox(
  ctx: CanvasRenderingContext2D,
  n: number,
  fill: Rgb,
  muted: Rgb,
  checked: boolean,
  matrix: number[][] = BAYER4,
): void {
  const px = cellCanvas(ctx, n, n)
  if (!checked) {
    px.rect(0, 0, n, 1, muted, 0.6)
    px.rect(0, n - 1, n, 1, muted, 0.6)
    px.rect(0, 0, 1, n, muted, 0.6)
    px.rect(n - 1, 0, 1, n, muted, 0.6)
    px.flush()
    return
  }
  const density = 0.8
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const lit = density > matrix[y & 3][x & 3]
      const k = 0.3 + density * 0.7
      px.cell(x, y, fill, clamp01(lit ? k : k * 0.4))
    }
  }
  for (const [x, y] of MARK) px.cell(x, y, MARK_INK, 0.95)
  px.flush()
}

/** Paint the switch track — dithered gradient in the accent when on, a
 * near-invisible muted wash when off. */
export function paintSwitchTrack(
  ctx: CanvasRenderingContext2D,
  cols: number,
  rows: number,
  fill: Rgb,
  muted: Rgb,
  on: boolean,
  matrix: number[][] = BAYER4,
): void {
  const px = cellCanvas(ctx, cols, rows)
  for (let y = 0; y < rows; y++) {
    const density = on ? 0.25 + 0.75 * ((y + 0.5) / rows) : 0.2
    for (let x = 0; x < cols; x++) {
      const lit = density > matrix[y & 3][x & 3]
      if (on) {
        const k = 0.3 + density * 0.7
        px.cell(x, y, fill, clamp01(lit ? k : k * 0.4))
      } else {
        px.cell(x, y, muted, lit ? 0.18 : 0.06)
      }
    }
  }
  px.flush()
}

/** A slider's fill texture — the charts' vocabulary. */
export type SliderVariant = "gradient" | "dotted" | "hatched" | "solid"

/** Paint the slider track: the span between lo..hi dithers in the chosen
 * texture, the rest reads as a muted rail; optional tick columns mark
 * divisions. */
export function paintSliderTrack(
  ctx: CanvasRenderingContext2D,
  cols: number,
  rows: number,
  fill: Rgb,
  muted: Rgb,
  lo: number,
  hi: number,
  variant: SliderVariant,
  ticks: number[],
  matrix: number[][] = BAYER4,
): void {
  const px = cellCanvas(ctx, cols, rows)
  const a = Math.round(cols * clamp01(lo))
  const b = Math.round(cols * clamp01(hi))
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (x >= a && x < b) {
        const t = (x - a + 0.5) / Math.max(1, b - a)
        const density = variant === "gradient" ? 0.35 + 0.65 * t : variant === "dotted" ? 0.5 : 0.75
        if (variant === "hatched" && ((x + y) & 3) >= 2) {
          px.cell(x, y, fill, 0.12)
        } else {
          const lit = variant === "solid" || density > matrix[y & 3][x & 3] - (variant === "dotted" ? 0.12 : 0)
          if (variant === "dotted" && !lit) {
            px.cell(x, y, fill, 0.1)
          } else {
            const k = 0.3 + density * 0.7
            px.cell(x, y, fill, clamp01(lit ? k : k * 0.4))
          }
        }
      } else {
        const lit = 0.25 > matrix[y & 3][x & 3]
        px.cell(x, y, muted, lit ? 0.2 : 0.06)
      }
    }
  }
  for (const t of ticks) {
    const x = Math.min(cols - 1, Math.round(cols * t))
    const inFill = x >= a && x < b
    px.rect(x, 0, 1, rows, muted, inFill ? 0.9 : 0.45, 2)
  }
  px.flush()
}

/** Paint one radio — a 1px pixel ring when unchecked, the ring in the accent
 * plus a dithered inner dot (distance check against the Bayer matrix) when
 * checked. */
export function paintRadio(
  ctx: CanvasRenderingContext2D,
  n: number,
  fill: Rgb,
  muted: Rgb,
  checked: boolean,
  matrix: number[][] = BAYER4,
): void {
  const px = cellCanvas(ctx, n, n)
  const c = (n - 1) / 2
  const edge = n / 2
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const d = Math.hypot(x - c, y - c)
      if (d > edge) continue
      if (d > edge - 1.2) {
        px.cell(x, y, checked ? fill : muted, 0.6)
      } else if (checked && d <= edge - 2.4) {
        const density = 0.8
        const lit = density > matrix[y & 3][x & 3]
        const k = 0.3 + density * 0.7
        px.cell(x, y, fill, clamp01(lit ? k : k * 0.4))
      }
    }
  }
  px.flush()
}

type Pt = [number, number]

/** 10 alternating outer/inner vertices of a 5-point star centred in a cell box,
 * `rot` tilts it (seeded for a little per-rating character). */
export function starPoly(c: number, rot: number): Pt[] {
  const outer = c - 0.5
  const inner = outer * 0.42
  const pts: Pt[] = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = rot - Math.PI / 2 + (i * Math.PI) / 5
    pts.push([c + Math.cos(a) * r, c + Math.sin(a) * r])
  }
  return pts
}

/** Whether a point lies inside a polygon (even-odd). */
export function inPoly(px: number, py: number, poly: Pt[]): boolean {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

/** Paint `max` dithered stars. Each star fills left-to-right up to its fraction
 * of `value` (so 3.5 lights three-and-a-half); the lit body is dense, the empty
 * remainder a faint dithered ghost, the boundary dissolving through the matrix. */
export function paintRating(
  ctx: CanvasRenderingContext2D,
  cells: number,
  max: number,
  value: number,
  fill: Rgb,
  matrix: number[][],
  rot: number,
): void {
  const px = cellCanvas(ctx, cells * max, cells)
  const poly = starPoly(cells / 2, rot)
  for (let s = 0; s < max; s++) {
    const level = Math.min(Math.max(value - s, 0), 1)
    const ox = s * cells
    for (let y = 0; y < cells; y++) {
      for (let x = 0; x < cells; x++) {
        if (!inPoly(x + 0.5, y + 0.5, poly)) continue
        const frac = x / cells
        const on = frac <= level
        const density = on ? 0.92 : 0.16
        if (density <= matrix[y & 3][x & 3]) continue
        if (on) px.cell(ox + x, y, fill, 1)
        else px.cell(ox + x, y, fill, 0.5, 0.55)
      }
    }
  }
  px.flush()
}

/** A rating's star tilt: none without a seed, a seeded little lean with one. */
export const ratingTilt = (seed: number | undefined): number =>
  seed !== undefined ? (xorshift32(Math.round(seed) ^ 0x51ed)() - 0.5) * 0.5 : 0

/** The star (1..max) under a pointer at fraction `f` (0..1) across the stars. */
export const ratingAt = (f: number, max: number): number => Math.min(Math.max(Math.ceil(f * max), 1), max)

/** The rating a key moves `value` to (arrows step, Home and End jump), or
 * `null` for a key a rating does not take. */
export function ratingKey(key: string, value: number, max: number): number | null {
  if (key === "ArrowRight" || key === "ArrowUp") return Math.min(value + 1, max)
  if (key === "ArrowLeft" || key === "ArrowDown") return Math.max(value - 1, 0)
  if (key === "Home") return 0
  if (key === "End") return max
  return null
}
