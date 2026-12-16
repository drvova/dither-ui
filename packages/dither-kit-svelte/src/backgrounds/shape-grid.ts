// ShapeGrid: the Solid layer's `ShapeGrid` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintShapeGrid, type ShapeGridParams } from "@dither-ui/kit/engine/shape-grid.ts"
import { background, type BackgroundOptions } from "./spec"

export type ShapeGridProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CFF67'] */
  colors?: string[]
  /** @docs number (cells across) */
  gap?: number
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

export const SHAPE_GRID = background<ShapeGridProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67"],
    gap: 18,
    speed: 0.5,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): ShapeGridParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    gap: p.gap,
    speed: p.speed,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintShapeGrid,
})
