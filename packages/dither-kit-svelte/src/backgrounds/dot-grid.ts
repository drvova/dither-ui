// DotGrid: the Solid layer's `DotGrid` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintDotGrid, type DotGridParams } from "@dither-ui/kit/engine/dot-grid.ts"
import { background, type BackgroundOptions } from "./spec"

export type DotGridProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CFF67'] */
  colors?: string[]
  /** @docs number (dots across) */
  gap?: number
  /** @docs number 0…1 (of cell) */
  dotSize?: number
  speed?: number
  glow?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
  mouseInteraction?: boolean
  mouseStrength?: number
}

const CELL = 3
const MAX_COLS = 260
const MAX_ROWS = 170

export const DOT_GRID = background<DotGridProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67"],
    gap: 26,
    dotSize: 0.5,
    speed: 0.5,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
    mouseInteraction: true,
    mouseStrength: 1,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): DotGridParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    gap: p.gap,
    dotSize: p.dotSize,
    speed: p.speed,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
    mouseStrength: p.mouseStrength,
  }),
  pointer: { follows: (p) => p.mouseInteraction },
  paint: (buffer, params, clock, matrix, _dt, _elapsed, pointer) =>
    paintDotGrid(buffer, params, clock, matrix, pointer),
})
