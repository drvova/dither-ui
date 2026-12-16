// GridMotion: the Solid layer's `GridMotion` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintGridMotion, type GridMotionParams } from "@dither-ui/kit/engine/grid-motion.ts"
import { background, type BackgroundOptions } from "./spec"

export type GridMotionProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#3DA5FF', '#7CE0FF'] */
  colors?: string[]
  /** @docs number (cells) */
  count?: number
  /** @docs number (drift direction) */
  angle?: number
  speed?: number
  lineWidth?: number
  glow?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 3
const MAX_COLS = 260
const MAX_ROWS = 170

export const GRID_MOTION = background<GridMotionProps>()({
  defaults: {
    colors: ["#3DA5FF", "#7CE0FF"],
    count: 14,
    angle: 0.5,
    speed: 0.5,
    lineWidth: 0.06,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): GridMotionParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    count: p.count,
    angle: p.angle,
    speed: p.speed,
    lineWidth: p.lineWidth,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintGridMotion,
})
