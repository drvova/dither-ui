// MetallicPaint: the Solid layer's `MetallicPaint` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintMetallicPaint, type MetallicPaintParams } from "@dither-ui/kit/engine/metallic-paint.ts"
import { background, type BackgroundOptions } from "./spec"

export type MetallicPaintProps = BackgroundOptions & {
  /** @docs string[] (hex)
   * @default ['#1A1A22', '#8890A0', '#E8ECF4'] */
  colors?: string[]
  scale?: number
  speed?: number
  distortion?: number
  /** @docs number (0-1) */
  opacity?: number
  /** @docs number (0-1) | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const METALLIC_PAINT = background<MetallicPaintProps>()({
  defaults: {
    colors: ["#1A1A22", "#8890A0", "#E8ECF4"],
    scale: 3,
    speed: 0.4,
    distortion: 0.6,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): MetallicPaintParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    scale: p.scale,
    speed: p.speed,
    distortion: p.distortion,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintMetallicPaint,
})
