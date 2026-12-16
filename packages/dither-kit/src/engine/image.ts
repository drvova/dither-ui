// The dithered image (`DitherImage` in every framework layer): what its
// props resolve to and how a frame is painted. A framework's component owns
// only its lifecycle (when to load, when to repaint) and calls these.

import { kitFromSeed } from "./dither-paint"
import {
  DEFAULT_MAX_COLS,
  DEFAULT_MAX_ROWS,
  STATIC_DEFAULT_MAX_COLS,
  STATIC_DEFAULT_MAX_ROWS,
  type DitherRenderMode,
  type PrecompiledDither,
} from "./precompile"
import { ditherImagePixels } from "./wasm"

/** What a dithered image takes in every framework layer, beside the class
 * its styling layer adds (`class` in each layer's `DitherImageProps`). */
export type DitherImageOptions = {
  /** @default required */
  src: string
  /** css px per dither cell — bigger means chunkier.
   * @docs number (px)
   * @default seed / 3 */
  cell?: number
  /** vertical crop focus for cover-fit: 0 top, 0.5 center, 1 bottom.
   * @docs number 0…1
   * @default seed / 0.5 */
  focusY?: number
  /** css px of dithered edge dissolve — 0 keeps hard edges.
   * @docs number (px)
   * @default seed / 0 */
  fade?: number
  /** @default undefined */
  seed?: number
  alt?: string
  renderMode?: DitherRenderMode
  /** @docs string | { src: string; width?: number; height?: number }
   * @default undefined */
  precompiled?: PrecompiledDither
  /** @default 960 / 600 live, 320 / 200 static */
  maxCols?: number
  /** @default 960 / 600 live, 320 / 200 static */
  maxRows?: number
}

/** The props that shape the print. */
export type DitherImageSettingsInput = Pick<
  DitherImageOptions,
  "cell" | "focusY" | "fade" | "seed" | "renderMode" | "maxCols" | "maxRows"
>

/** The print's settings, every prop resolved: given, else the seed's, else
 * the default (the resolution caps by render mode). */
export type DitherImageSettings = {
  cell: number
  focusY: number
  fade: number
  maxCols: number
  maxRows: number
}

export function ditherImageSettings(p: DitherImageSettingsInput): DitherImageSettings {
  const s = p.seed !== undefined ? kitFromSeed(p.seed) : null
  const isStatic = p.renderMode === "static"
  return {
    cell: p.cell ?? s?.cell ?? 3,
    focusY: p.focusY ?? s?.focusY ?? 0.5,
    fade: p.fade ?? s?.fade ?? 0,
    maxCols: p.maxCols ?? (isStatic ? STATIC_DEFAULT_MAX_COLS : DEFAULT_MAX_COLS),
    maxRows: p.maxRows ?? (isStatic ? STATIC_DEFAULT_MAX_ROWS : DEFAULT_MAX_ROWS),
  }
}

/** Ordered-dither an image into chunky cells on `canvas` for a `width` x
 * `height` css px box: the image cover-fit onto the cell grid (cropped at
 * `focusY`), then `ditherImagePixels` keeps each cell's hue, lit or dimmed
 * by the matrix: the same texture the buttons and charts use, applied to
 * arbitrary artwork. */
export function paintDitherImage(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  width: number,
  height: number,
  settings: DitherImageSettings,
  matrix: number[][],
): void {
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx || width <= 0 || height <= 0 || !img.naturalWidth) return
  const { cell, focusY, fade, maxCols, maxRows } = settings
  const cols = Math.min(maxCols, Math.max(4, Math.round(width / cell)))
  const rows = Math.min(maxRows, Math.max(4, Math.round(height / cell)))
  canvas.width = cols
  canvas.height = rows

  const scale = Math.max(cols / img.naturalWidth, rows / img.naturalHeight)
  const sw = cols / scale
  const sh = rows / scale
  const sx = (img.naturalWidth - sw) / 2
  const sy = (img.naturalHeight - sh) * focusY
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows)

  const px = ctx.getImageData(0, 0, cols, rows)
  ditherImagePixels(px.data, cols, rows, matrix, fade, cell)
  ctx.putImageData(px, 0, 0)
}

const sameSettings = (a: DitherImageSettings, b: DitherImageSettings) =>
  a.cell === b.cell && a.focusY === b.focusY && a.fade === b.fade && a.maxCols === b.maxCols && a.maxRows === b.maxRows
const sameMatrix = (a: number[][], b: number[][]) => a.every((row, y) => row.every((v, x) => v === b[y][x]))

/** What a dithered image shows, as its framework hands it over. A new
 * `src`, `precompiled` or `renderMode` restarts the runtime; new
 * `settings` or a new `matrix` (compared by value, however often a
 * framework hands them over) repaint. */
export type DitherImageState = {
  src: string
  /** A precompiled image stands in for the canvas: nothing to paint. */
  precompiled: boolean
  renderMode: DitherRenderMode
  settings: DitherImageSettings
  matrix: number[][]
}

/** The elements a dithered image paints into, read when it paints: the
 * canvas is off the page while a precompiled image stands in for it. */
export type DitherImageView = {
  box(): HTMLElement | undefined
  canvas(): HTMLCanvasElement | undefined
}

/** A dithered image's behaviour, whatever framework renders it: fetches the
 * source only as the frame nears the viewport (an eager load pulls a
 * multi-hundred-KB sheet at mount on pages where the image sits far below
 * the fold; eager when there is no IntersectionObserver), repaints on a
 * resize when live, on a load and on new settings. Made by a component,
 * touching nothing until `mount` (a server render makes one and never
 * mounts it); `dispose` lets go of everything. */
export function ditherImageRuntime(view: DitherImageView) {
  let state: DitherImageState | undefined
  let img: HTMLImageElement | undefined
  let ro: ResizeObserver | null = null
  let io: IntersectionObserver | null = null
  let restartToken = 0

  function paint() {
    const box = view.box()
    const canvas = view.canvas()
    if (!box || !canvas || !img || !state || state.precompiled) return
    const rect = box.getBoundingClientRect()
    paintDitherImage(canvas, img, rect.width, rect.height, state.settings, state.matrix)
  }

  function load() {
    if (!img || !state || state.precompiled) return
    img.onload = paint
    if (img.src !== state.src) img.src = state.src
    else if (img.complete) paint()
  }

  function stop() {
    ro?.disconnect()
    ro = null
    io?.disconnect()
    io = null
    if (img) img.onload = null
  }

  function start() {
    const token = ++restartToken
    stop()
    if (state?.precompiled) return
    queueMicrotask(() => {
      if (token !== restartToken || !state || state.precompiled) return
      const box = view.box()
      if (state.renderMode !== "static" && typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(paint)
        if (box) ro.observe(box)
      }
      if (typeof IntersectionObserver !== "undefined" && box) {
        io = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              io?.disconnect()
              io = null
              load()
            }
          },
          { rootMargin: "400px" },
        )
        io.observe(box)
      } else load()
    })
  }

  return {
    mount(first: DitherImageState) {
      state = first
      img = new Image()
      img.crossOrigin = "anonymous"
      start()
    },
    update(next: DitherImageState) {
      const prev = state
      state = next
      if (!img || !prev) return
      if (prev.src !== next.src || prev.precompiled !== next.precompiled || prev.renderMode !== next.renderMode) start()
      if (!sameSettings(prev.settings, next.settings) || !sameMatrix(prev.matrix, next.matrix)) paint()
    },
    dispose() {
      restartToken += 1
      stop()
    },
  }
}
