// The surfaces' canvas paints: a separator's rule, a timeline's dot, a
// meter's and a progress bar's track, the skeleton's shimmer and the
// spinner's frames and the tabs' markers, each printed on its cell
// grid through the matrix.
// Framework-free: every layer's surface sizes its canvas and hands it here.

import { SPINNER_DEFAULT, type SpinnerParams } from "./dither-paint"
import type { Rgb } from "./palette"
import { BAYER4, clamp01, fillOf, type PixelColor, xorshift32 } from "./pixel"
import { cellCanvas, clearRasterBuffer, createRasterBuffer, type RasterBuffer, setOrBlendRasterPixel } from "./raster"

const GREY = fillOf("grey")

/** A one-cell line whose pixels drop out toward both ends through the Bayer
 * matrix — DitherImage's edge-dissolve recipe applied to a rule. */
export function paintSeparator(
  ctx: CanvasRenderingContext2D,
  cells: number,
  vertical: boolean,
  matrix: number[][] = BAYER4,
): void {
  const px = cellCanvas(ctx, vertical ? 1 : cells, vertical ? cells : 1)
  const half = cells / 2
  for (let i = 0; i < cells; i++) {
    const e = 1 - Math.abs(i + 0.5 - half) / half // 1 at center, 0 at ends
    const x = vertical ? 0 : i
    const y = vertical ? i : 0
    if (e < 1 && e * e <= matrix[y & 3][x & 3]) continue
    px.cell(x, y, GREY, 0.35 + 0.45 * e)
  }
  px.flush()
}

/** A small dithered filled dot — dense core fading at the rim through Bayer. */
export function paintTimelineDot(ctx: CanvasRenderingContext2D, cells: number, color: PixelColor): void {
  const px = cellCanvas(ctx, cells, cells)
  const c = cells / 2
  const fill = fillOf(color)
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const r = Math.hypot(x + 0.5 - c, y + 0.5 - c) / c // 0 center → 1 rim
      const density = 1 - r
      if (density <= 0 || density <= BAYER4[y & 3][x & 3]) continue
      px.cell(x, y, fill, 0.5 + 0.5 * density)
    }
  }
  px.flush()
}

/** Paint the meter track — DitherProgress's determinate recipe, no motion. */
export function paintMeter(
  ctx: CanvasRenderingContext2D,
  cols: number,
  rows: number,
  fill: Rgb,
  muted: Rgb,
  ratio: number,
  matrix: number[][] = BAYER4,
): void {
  const px = cellCanvas(ctx, cols, rows)
  const filled = Math.round(cols * clamp01(ratio))
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (x < filled) {
        const density = 0.35 + 0.65 * ((x + 0.5) / Math.max(1, filled))
        const lit = density > matrix[y & 3][x & 3]
        const k = 0.3 + density * 0.7
        px.cell(x, y, fill, clamp01(lit ? k : k * 0.4))
      } else {
        const lit = 0.25 > matrix[y & 3][x & 3]
        px.cell(x, y, muted, lit ? 0.2 : 0.06)
      }
    }
  }
  px.flush()
}

const BAND_RATIO = 0.4

/** Paint the progress track. `band` null → determinate fill up to `ratio`;
 * otherwise a 40%-wide dithered band starting at cell `band` (wrapping),
 * with the Bayer sampling shifted so the texture itself scrolls. */
/** An indeterminate progress band's first column `ms` into its run: one
 * step per 50ms, entering from the left and wrapping once it has left;
 * `still` holds it centred (reduced motion). */
export function progressBand(cols: number, ms: number, still: boolean): number {
  const bandW = Math.max(2, Math.round(cols * BAND_RATIO))
  if (still) return Math.round((cols - bandW) / 2)
  return (Math.floor(ms / 50) % (cols + bandW)) - bandW
}

export function paintProgress(
  ctx: CanvasRenderingContext2D,
  cols: number,
  rows: number,
  fill: Rgb,
  muted: Rgb,
  ratio: number,
  band: number | null,
  matrix: number[][] = BAYER4,
): void {
  const px = cellCanvas(ctx, cols, rows)
  const bandW = Math.max(2, Math.round(cols * BAND_RATIO))
  const span = cols + bandW
  const filled = Math.round(cols * clamp01(ratio))
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let density: number | null = null
      let bx = x
      if (band === null) {
        if (x < filled) density = 0.35 + 0.65 * ((x + 0.5) / Math.max(1, filled))
      } else {
        const p = (((x - band) % span) + span) % span
        if (p < bandW) {
          density = 0.35 + 0.65 * ((p + 0.5) / bandW)
          bx = x - band
        }
      }
      if (density !== null) {
        const lit = density > matrix[y & 3][((bx % 4) + 4) & 3]
        const k = 0.3 + density * 0.7
        px.cell(x, y, fill, clamp01(lit ? k : k * 0.4))
      } else {
        const lit = 0.25 > matrix[y & 3][x & 3]
        px.cell(x, y, muted, lit ? 0.2 : 0.06)
      }
    }
  }
  px.flush()
}

/** Shimmer character — seed varies the breathe rate, amplitude and baseline
 * so each seeded skeleton pulses uniquely; the default stays calm and steady. */
export function shimmerFromSeed(seed: number) {
  const rand = xorshift32(Math.round(seed) ^ 0x3c6ef372)
  return { base: 0.4 + rand() * 0.1, amp: 0.06 + rand() * 0.12, rate: 0.001 + rand() * 0.0015 }
}
export const SHIMMER_DEFAULT = { base: 0.45, amp: 0.1, rate: 0.0015 }

/** The muted field's density at a phase: it breathes around a baseline so
 * pixels flip on and off through their Bayer thresholds as the sine sweeps. */
export const densityAt = (shimmer: typeof SHIMMER_DEFAULT, phase: number) =>
  shimmer.base + shimmer.amp * Math.sin(phase)

/** How many of the matrix's thresholds a density clears: the frame depends
 * on nothing else, so a shimmer has at most 17 distinct frames. */
export const levelOf = (thresholds: number[], density: number) => {
  let n = 0
  for (const t of thresholds) if (density > t) n++
  return n
}

/** One frame of the muted field at a density. */
export function paintSkeleton(
  ctx: CanvasRenderingContext2D,
  cols: number,
  rows: number,
  density: number,
  matrix: number[][] = BAYER4,
): void {
  const px = cellCanvas(ctx, cols, rows)
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const lit = density > matrix[y & 3][x & 3]
      px.cell(x, y, GREY, lit ? 0.5 : 0.18, 0.8)
    }
  }
  px.flush()
}

const TAU = Math.PI * 2

/** A spinner is a point in a continuous form space, not a preset. Three axes
 * are seeded independently:
 *   • SHAPE  — the silhouette the pattern lives on: a circle ring, a square
 *              box-ring, or a horizontal bar (each pixel gets a path coord t
 *              in 0..1 walking that outline).
 *   • FLOW   — how brightness animates along t: sweep (a comet head chasing
 *              the outline), pulse (the whole shape breathing), or wave (bright
 *              bands travelling the outline).
 *   • DETAIL — arc/taper/segments/spokes/innerRatio carving the lit pattern.
 * So one seed yields a rotating ring, a breathing square, dashes racing a bar,
 * a travelling-wave donut — and everything between. Ranges bounded so no seed
 * is unreadable. ONE render loop draws any point; widen params, never branch
 * per preset. */
/** Perimeter coordinate 0..1 walking a unit-square outline, continuous across
 * corners — the square's answer to a circle's angle. */
export function squareT(sx: number, sy: number): number {
  const ax = Math.abs(sx)
  const ay = Math.abs(sy)
  if (sy < 0 && ay >= ax) return (sx + 1) / 8 // top L→R
  if (sx > 0 && ax >= ay) return 0.25 + (sy + 1) / 8 // right T→B
  if (sy > 0 && ay >= ax) return 0.5 + (1 - sx) / 8 // bottom R→L
  return 0.75 + (1 - sy) / 8 // left B→T
}

/** One frame — walk every cell, resolve its outline membership + path coord by
 * SHAPE, its brightness by FLOW, then carve detail and dither. `phase` (0..1)
 * advances over time. */
export function spinnerFrame(
  cells: number,
  fill: Rgb,
  phase: number,
  matrix: number[][] = BAYER4,
  p: SpinnerParams = SPINNER_DEFAULT,
  out: RasterBuffer = createRasterBuffer(cells, cells),
): RasterBuffer {
  clearRasterBuffer(out)
  const c = cells / 2
  const half = c - 0.5
  const arc = Math.max(0.05, Math.min(1, p.arc))
  const ph = (((phase * p.dir) % 1) + 1) % 1
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const nx = (x + 0.5 - c) / half // -1..1
      const ny = (y + 0.5 - c) / half
      // SHAPE: membership on the outline + path coordinate t (0..1) + angle.
      let lit: boolean
      let t: number
      let ang: number
      if (p.shape === 1) {
        const d = Math.max(Math.abs(nx), Math.abs(ny))
        lit = d >= p.innerRatio && d <= 1
        t = squareT(nx / (d || 1), ny / (d || 1))
        ang = t * TAU
      } else if (p.shape === 2) {
        lit = Math.abs(ny) <= 0.4 && Math.abs(nx) <= 1
        t = (nx + 1) / 2
        ang = t * TAU
      } else {
        const r = Math.hypot(nx, ny)
        lit = r >= p.innerRatio && r <= 1
        ang = (Math.atan2(ny, nx) + TAU) % TAU
        t = ang / TAU
      }
      if (!lit) continue
      // FLOW: brightness along the outline.
      let bright: number
      if (p.flow === 1) {
        bright = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(ph * TAU)) // breathe
      } else if (p.flow === 2) {
        bright = (0.5 + 0.5 * Math.sin((t * p.waveCount - ph) * TAU)) ** 1.6 // travelling
      } else {
        const rel = (((t - ph) % 1) + 1) % 1 // sweep head at ph
        bright = rel <= arc ? 1 - p.taper * (rel / arc) : 0
      }
      // DETAIL: dashes along the outline, radial petals on round shapes.
      if (p.segments > 0 && (t * p.segments) % 1 > 0.6) bright = 0
      if (p.spokes > 0 && p.shape !== 2) bright *= 0.35 + 0.65 * Math.abs(Math.cos((ang * p.spokes) / 2)) ** 2
      if (bright <= 0 || bright <= matrix[y & 3][x & 3]) continue
      const alpha = 0.4 + 0.6 * bright
      setOrBlendRasterPixel(out, x, y, fill, alpha)
    }
  }
  return out
}

const CELL = 2

/** Underline: a dither ramp along the run (same recipe as the gradient fade). */
export function paintUnderline(
  canvas: HTMLCanvasElement,
  length: number,
  color: PixelColor,
  vertical: boolean,
  matrix: number[][],
) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx || length <= 0) return
  const cells = Math.max(4, Math.round(length / CELL))
  canvas.width = vertical ? 1 : cells
  canvas.height = vertical ? cells : 1
  const fill = fillOf(color)
  const px = cellCanvas(ctx, canvas.width, canvas.height)
  for (let i = 0; i < cells; i++) {
    const density = (i + 0.5) / cells
    const lit = density > matrix[0][i & 3]
    const alpha = lit ? 0.35 + 0.65 * density : 0.12 * density
    if (alpha <= 0.004) continue
    if (vertical) px.cell(0, i, fill, alpha)
    else px.cell(i, 0, fill, alpha)
  }
  px.flush()
}

/** Washed: a quiet rest-intensity fill behind the active tab. */
export function paintWash(canvas: HTMLCanvasElement, w: number, h: number, color: PixelColor, matrix: number[][]) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx || w <= 0 || h <= 0) return
  const cols = Math.max(4, Math.round(w / CELL))
  const rows = Math.max(4, Math.round(h / CELL))
  canvas.width = cols
  canvas.height = rows
  const fill = fillOf(color)
  const px = cellCanvas(ctx, cols, rows)
  for (let y = 0; y < rows; y++) {
    const density = 0.2 + 0.5 * ((y + 0.5) / rows)
    for (let x = 0; x < cols; x++) {
      const lit = density > matrix[y & 3][x & 3]
      px.cell(x, y, fill, lit ? 0.32 : 0.08)
    }
  }
  // The rule along the foot, over the wash.
  px.rect(0, rows - 1, cols, 1, fill, 0.5)
  px.flush()
}
