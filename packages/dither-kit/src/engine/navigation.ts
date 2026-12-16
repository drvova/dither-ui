// What the navigation family computes and paints, framework-free: the
// pagination's page list and turn, the sidebar item's active rail, the nav
// menu's underline, and the preview rail's ticks.

import { BAYER4, fillOf, type PixelColor } from "./pixel"
import { cellCanvas } from "./raster"

/** Compact page list with ellipsis anchors — always shows first, last, the
 * current page and `siblings` on each side, collapsing the rest to "…". */
export function pageList(page: number, total: number, siblings = 1): (number | "…")[] {
  const range = (s: number, e: number) => Array.from({ length: e - s + 1 }, (_, i) => s + i)
  const slots = siblings * 2 + 5
  if (total <= slots) return range(1, total)
  const left = Math.max(page - siblings, 1)
  const right = Math.min(page + siblings, total)
  const leftDots = left > 2
  const rightDots = right < total - 1
  if (!leftDots && rightDots) return [...range(1, 3 + siblings * 2), "…", total]
  if (leftDots && !rightDots) return [1, "…", ...range(total - (2 + siblings * 2), total)]
  return [1, "…", ...range(left, right), "…", total]
}

/** The page a request for `p` turns to, kept within 1..total; null when it
 * is the page already shown. */
export function turnPage(p: number, page: number, total: number): number | null {
  const next = Math.min(Math.max(p, 1), total)
  return next === page ? null : next
}

/** 2px dithered rail marking the active sidebar item — same recipe as the
 * tabs underline, swelling toward its middle. */
export function paintItemRail(
  canvas: HTMLCanvasElement,
  color: PixelColor,
  cssHeight: number,
  matrix: number[][] = BAYER4,
): void {
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) return
  const rows = Math.max(4, Math.round(cssHeight / 2))
  canvas.width = 1
  canvas.height = rows
  const fill = fillOf(color)
  const px = cellCanvas(ctx, 1, rows)
  for (let y = 0; y < rows; y++) {
    const k = 0.55 + 0.45 * (1 - Math.abs(y / rows - 0.5) * 2)
    if (k > matrix[y & 3][0] * 0.9) px.cell(0, y, fill, k)
  }
  px.flush()
}

const UNDERLINE_CELL = 2

/** Paint the nav menu's 2px underline — the same horizontal dither ramp as
 * DitherTabs. */
export function paintNavUnderline(
  canvas: HTMLCanvasElement,
  width: number,
  color: PixelColor,
  matrix: number[][] = BAYER4,
): void {
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx || width <= 0) return
  const cols = Math.max(4, Math.round(width / UNDERLINE_CELL))
  canvas.width = cols
  canvas.height = 1
  const fill = fillOf(color)
  const px = cellCanvas(ctx, cols, 1)
  for (let x = 0; x < cols; x++) {
    const density = (x + 0.5) / cols
    const lit = density > matrix[0][x & 3]
    const alpha = lit ? 0.35 + 0.65 * density : 0.12 * density
    if (alpha <= 0.004) continue
    px.cell(x, 0, fill, alpha)
  }
  px.flush()
}

/** A preview rail tick's width in px: 16 active, 10 at rest, swelling by up
 * to 16 more in a pyramid of `range` px around the pointer at `at` (no
 * swell: the pointer away, or motion reduced). */
export function railTickWidth(
  active: boolean,
  swell: { at: number; center: number | null; range: number } | null,
): number {
  const rest = active ? 16 : 10
  if (!swell) return rest
  const w = swell.center === null ? 0 : Math.max(0, 1 - Math.abs(swell.at - swell.center) / swell.range)
  return rest + 16 * w
}

/** The tick nearest the pointer at `at`, by the ticks' centres (null where
 * a tick has none); null when there is none. */
export function nearestTick(at: number, centers: (number | null)[]): number | null {
  let best: number | null = null
  let bd = Infinity
  for (let i = 0; i < centers.length; i++) {
    const c = centers[i]
    if (c === null) continue
    const d = Math.abs(at - c)
    if (d < bd) {
      bd = d
      best = i
    }
  }
  return best
}
