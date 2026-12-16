// ShapeBlur: the Solid layer's `ShapeBlur` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintShapeBlur, type ShapeBlurParams } from "@dither-ui/kit/engine/shape-blur.ts"
import { background, type BackgroundOptions } from "./spec"

export type ShapeBlurProps = BackgroundOptions & {
  /** @docs string[] (hex)
   * @default ['#5227FF', '#7CFF67'] */
  colors?: string[]
  size?: number
  speed?: number
  softness?: number
  mouseInteraction?: boolean
  /** @docs number (0-1) */
  opacity?: number
  /** @docs number (0-1) | boolean
   * @default 1 */
  dither?: number | boolean
  mouseStrength?: number
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const SHAPE_BLUR = background<ShapeBlurProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67"],
    size: 0.4,
    speed: 0.6,
    softness: 0.3,
    opacity: 1,
    dither: 0.6 as number | boolean,
    mouseInteraction: true,
    mouseStrength: 0.5,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): ShapeBlurParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    size: p.size,
    speed: p.speed,
    softness: p.softness,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
    mouseStrength: p.mouseStrength,
  }),
  pointer: { follows: (p) => p.mouseInteraction },
  paint: (buffer, params, clock, matrix, _dt, _elapsed, pointer) =>
    paintShapeBlur(buffer, params, clock, matrix, pointer),
})
