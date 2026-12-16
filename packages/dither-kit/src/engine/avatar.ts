// The generative avatar: a name's model (its pattern, densities and ink),
// a frame of its entrance printed cell by cell through the matrix, and the
// entrance played on a canvas (directed by the kit clock). Framework-free:
// every layer's `DitherAvatar` sizes its canvases and hands them here.

import { bakedSettled } from "./baked"
import { directedTime, isDirected, onSeek } from "./clock"
import { cellWriter, clearRasterBuffer, createRasterBuffer, putRasterBuffer, type RasterBuffer } from "./raster"
import { type AvatarPattern, clampGrid, normalizePattern, seededPattern } from "./avatar-pattern"
import { clamp01, fillOf, hueFill, type PixelColor, pixelPrefersReducedMotion } from "./pixel"

export type AvatarMirror = "auto" | "horizontal" | "vertical"

export type AvatarModel = {
  grid: number
  on: boolean[]
  density: number[]
  fill: [number, number, number]
}

export function avatarModel(
  name: string,
  colorProp: PixelColor | undefined,
  mirrorProp: AvatarMirror,
  gridProp: number,
  patternProp: AvatarPattern | undefined,
): AvatarModel {
  const grid = clampGrid(gridProp)
  const seeded = seededPattern(name, grid, mirrorProp)
  const fill = colorProp != null ? fillOf(colorProp) : hueFill(seeded.drawnHue)
  // An explicit pattern (drawn cells or a dithered image) overrides the seed;
  // the colour still derives from the name unless overridden.
  if (patternProp) {
    const { on, density } = normalizePattern(patternProp, grid)
    return { grid, on, density, fill }
  }
  return { grid, on: seeded.on, density: seeded.density, fill }
}

export type AvatarPaintOpts = {
  duration: number
  cellPx: number
  boost: number // additive per-cell density bias
  offTier: number // alpha tier of unlit backing pixels
}

/** The avatar `progress` into its entrance (1: whole), a pixel a backing
 * cell; into `out` when given (the entrance's frames reuse one). */
export function avatarFrame(
  model: AvatarModel,
  matrix: number[][],
  progress: number,
  { cellPx, boost, offTier }: Pick<AvatarPaintOpts, "cellPx" | "boost" | "offTier">,
  out?: RasterBuffer,
): RasterBuffer {
  const grid = model.grid
  const cp = Math.max(1, Math.round(cellPx))
  const px = grid * cp
  const raster = out?.width === px ? out : createRasterBuffer(px, px)
  clearRasterBuffer(raster)
  const cells = cellWriter(raster)
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      if (!model.on[r * grid + c]) continue
      const start = matrix[r % 4][c % 4] * 0.7
      const cellAlpha = clamp01((progress - start) / 0.3)
      if (cellAlpha <= 0) continue
      const density = clamp01(model.density[r * grid + c] + boost)
      const base = 0.35 + 0.65 * density
      for (let py = 0; py < cp; py++) {
        for (let pxi = 0; pxi < cp; pxi++) {
          const gx = c * cp + pxi
          const gy = r * cp + py
          const lit = density > matrix[gy & 3][gx & 3]
          const alpha = (lit ? base : base * offTier) * cellAlpha
          cells.cell(gx, gy, model.fill, alpha)
        }
      }
    }
  }
  return raster
}

export function paintAvatar(
  canvas: HTMLCanvasElement,
  bloomCanvas: HTMLCanvasElement | null,
  model: AvatarModel,
  matrix: number[][],
  { duration, ...opts }: AvatarPaintOpts,
): (() => void) | undefined {
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) return undefined
  const bloomCtx = bloomCanvas?.getContext("2d") ?? null
  let raster: RasterBuffer | undefined
  let image: ImageData | undefined

  const draw = (progress: number) => {
    raster = avatarFrame(model, matrix, progress, opts, raster)
    if (canvas.width !== raster.width) {
      canvas.width = canvas.height = raster.width
      if (bloomCanvas) bloomCanvas.width = bloomCanvas.height = raster.width
    }
    image = putRasterBuffer(ctx, raster, image)
    if (bloomCtx) {
      bloomCtx.clearRect(0, 0, raster.width, raster.width)
      bloomCtx.drawImage(canvas, 0, 0)
    }
  }

  // A canvas showing the build's settled frame starts where its entrance ends.
  if (pixelPrefersReducedMotion() || bakedSettled(canvas)) {
    draw(1)
    return undefined
  }

  let raf = 0
  const ease = (t: number) => 1 - (1 - clamp01(t)) ** 3
  // Directed (clock.ts): the entrance is at the moment's progress, no loop.
  const paintAt = (ms: number) => {
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    draw(ease(ms / duration))
  }
  const unseek = onSeek((ms) => {
    if (ms !== null) paintAt(ms)
  })
  if (isDirected()) {
    paintAt(directedTime() ?? 0)
  } else {
    const startTime = performance.now()
    const tick = (now: number) => {
      const t = clamp01((now - startTime) / duration)
      draw(ease(t))
      if (t < 1 && !isDirected()) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
  }
  return () => {
    cancelAnimationFrame(raf)
    unseek()
  }
}
