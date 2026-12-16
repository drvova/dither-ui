// RippleGrid: the Solid layer's `RippleGrid` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintRippleGrid, type RippleGridParams } from "@dither-ui/kit/engine/ripple-grid.ts"
import { background, type BackgroundOptions } from "./spec"

export type RippleGridProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#3DA5FF', '#7CE0FF', '#CFF6FF'] */
  colors?: string[]
  /** @docs number (dots across) */
  gap?: number
  /** @docs number 0…1 (of cell) */
  dotSize?: number
  frequency?: number
  speed?: number
  glow?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 3
const MAX_COLS = 260
const MAX_ROWS = 170

export const RIPPLE_GRID = background<RippleGridProps>()({
  defaults: {
    colors: ["#3DA5FF", "#7CE0FF", "#CFF6FF"],
    gap: 26,
    dotSize: 0.6,
    frequency: 26,
    speed: 0.5,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): RippleGridParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    gap: p.gap,
    dotSize: p.dotSize,
    frequency: p.frequency,
    speed: p.speed,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintRippleGrid,
})
