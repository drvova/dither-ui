// The gauge: an instrument dial's geometry and its printed band, framework-free.
// The dial sweeps 240 degrees clockwise from
// the lower left to the lower right (screen angles: 0 points right, y down),
// the band between two radii printed cell by cell through the threshold
// matrix: filled up to the needle with its density rising along the sweep,
// the rest a faint track, and past `warn` the zone in the warning ink, as a
// dial marks the range not to run in.

import type { Rgb } from "./palette"
import { clamp01 } from "./pixel"
import { cellCanvas } from "./raster"

/** Where the sweep starts and how far it turns, in degrees. */
export const GAUGE_START = 150
export const GAUGE_SWEEP = 240
/** The band's inner and outer radius, as shares of the dial's radius. */
export const GAUGE_BAND = [0.72, 0.94] as const

/** The needle's angle in degrees for a reading at `ratio` (0..1) of the scale. */
export const gaugeAngle = (ratio: number): number => GAUGE_START + clamp01(ratio) * GAUGE_SWEEP

/** The point at `angle` degrees and `r` (a share of the radius) on a dial of
 * radius 50 centred in a 100 by 100 box, the box the dial's SVG draws in. */
export function gaugePoint(angle: number, r: number): [number, number] {
  const a = (angle * Math.PI) / 180
  return [50 + Math.cos(a) * 50 * r, 50 + Math.sin(a) * 50 * r]
}

/** The ratios of the major ticks: `ticks` intervals, so ticks + 1 marks. */
export function gaugeTicks(ticks: number): number[] {
  const n = Math.max(1, Math.round(ticks))
  return Array.from({ length: n + 1 }, (_, i) => i / n)
}

/** How far along the sweep (0..1) a cell at (dx, dy) from the centre sits,
 * or null outside the sweep's gap at the bottom. */
export function gaugeAlong(dx: number, dy: number): number | null {
  let deg = (Math.atan2(dy, dx) * 180) / Math.PI
  deg = (((deg - GAUGE_START) % 360) + 360) % 360
  return deg <= GAUGE_SWEEP ? deg / GAUGE_SWEEP : null
}

/** Print the band on a `cells` by `cells` grid: filled to `ratio`, the zone
 * past `warn` (null: none) in `warnInk`, the rest a faint track. */
export function paintGauge(
  ctx: CanvasRenderingContext2D,
  cells: number,
  ink: Rgb,
  track: Rgb,
  warnInk: Rgb,
  ratio: number,
  warn: number | null,
  matrix: number[][],
): void {
  const px = cellCanvas(ctx, cells, cells)
  const c = cells / 2
  const [inner, outer] = GAUGE_BAND
  const fill = clamp01(ratio)
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const dx = x + 0.5 - c
      const dy = y + 0.5 - c
      const r = Math.hypot(dx, dy) / c
      if (r < inner || r > outer) continue
      const t = gaugeAlong(dx, dy)
      if (t === null) continue
      const threshold = matrix[y & 3][x & 3]
      const zone = warn !== null && t >= warn
      if (t <= fill) {
        const density = 0.35 + 0.65 * (t / Math.max(fill, 1e-6))
        const k = 0.3 + density * 0.7
        px.cell(x, y, zone ? warnInk : ink, clamp01(density > threshold ? k : k * 0.4))
      } else if (zone) {
        px.cell(x, y, warnInk, 0.4 > threshold ? 0.45 : 0.12)
      } else {
        px.cell(x, y, track, 0.25 > threshold ? 0.2 : 0.06)
      }
    }
  }
  px.flush()
}

/** A segment of the dial's face, in its 100-unit box. */
export type GaugeLine = { x1: number; y1: number; x2: number; y2: number }

/** The dial's major ticks for `ticks` intervals over `min..max`: each tick,
 * where its numeral stands and reads, and whether it is named (past six
 * intervals a numeral goes on every other major, the ends always). */
export function gaugeScale(
  ticks: number,
  min: number,
  max: number,
): (GaugeLine & { t: number; nx: number; ny: number; text: string; named: boolean })[] {
  return gaugeTicks(ticks).map((t, i) => {
    const a = gaugeAngle(t)
    const [x1, y1] = gaugePoint(a, 0.6)
    const [x2, y2] = gaugePoint(a, 0.69)
    const [nx, ny] = gaugePoint(a, 0.47)
    const n = min + (max - min) * t
    const named = Math.round(ticks) <= 6 || i % 2 === 0
    return { t, x1, y1, x2, y2, nx, ny, text: Number.isInteger(n) ? String(n) : n.toFixed(1), named }
  })
}

/** A minor tick halfway between each pair of majors. */
export function gaugeMinor(ticks: number): GaugeLine[] {
  const n = Math.max(1, Math.round(ticks))
  return Array.from({ length: n }, (_, i) => {
    const a = gaugeAngle((i + 0.5) / n)
    const [x1, y1] = gaugePoint(a, 0.64)
    const [x2, y2] = gaugePoint(a, 0.69)
    return { x1, y1, x2, y2 }
  })
}

/** The needle at `shown` (0..1 of the sweep), its tail past the hub. */
export function gaugeNeedle(shown: number): GaugeLine {
  const a = gaugeAngle(shown)
  const [x1, y1] = gaugePoint(a + 180, 0.12)
  const [x2, y2] = gaugePoint(a, 0.84)
  return { x1, y1, x2, y2 }
}

/** Whether a dial of `ticks` intervals prints numerals at all. */
export const gaugeNumerals = (ticks: number): boolean => Math.round(ticks) <= 12
