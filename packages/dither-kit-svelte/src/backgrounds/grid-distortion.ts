// GridDistortion: the Solid layer's `GridDistortion` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintGridDistortion, type GridDistortionParams } from "@dither-ui/kit/engine/grid-distortion.ts"
import { background, type BackgroundOptions } from "./spec"

export type GridDistortionProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CFF67'] */
  colors?: string[]
  /** @docs number (cells) */
  count?: number
  /** @docs number (fbm warp) */
  distortion?: number
  speed?: number
  lineWidth?: number
  glow?: number
  mouseInteraction?: boolean
  mouseStrength?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 3
const MAX_COLS = 260
const MAX_ROWS = 170

export const GRID_DISTORTION = background<GridDistortionProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67"],
    count: 14,
    distortion: 1,
    speed: 0.5,
    lineWidth: 0.06,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
    mouseInteraction: true,
    mouseStrength: 1,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): GridDistortionParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    count: p.count,
    distortion: p.distortion,
    speed: p.speed,
    lineWidth: p.lineWidth,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
    mouseStrength: p.mouseStrength,
  }),
  pointer: { follows: (p) => p.mouseInteraction },
  paint: (buffer, params, clock, matrix, _dt, _elapsed, pointer) =>
    paintGridDistortion(buffer, params, clock, matrix, pointer),
})
