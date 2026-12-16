// DotField: the Solid layer's `DotField` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintDotField, type DotFieldParams } from "@dither-ui/kit/engine/dot-field.ts"
import { background, type BackgroundOptions } from "./spec"

export type DotFieldProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CFF67'] */
  colors?: string[]
  /** @docs number (dots across) */
  gap?: number
  speed?: number
  /** @docs number (radius breathe) */
  sizeVariation?: number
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

export const DOT_FIELD = background<DotFieldProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67"],
    gap: 26,
    speed: 0.5,
    sizeVariation: 1,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
    mouseInteraction: true,
    mouseStrength: 1,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): DotFieldParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    gap: p.gap,
    speed: p.speed,
    sizeVariation: p.sizeVariation,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
    mouseStrength: p.mouseStrength,
  }),
  pointer: { follows: (p) => p.mouseInteraction },
  paint: (buffer, params, clock, matrix, _dt, _elapsed, pointer) =>
    paintDotField(buffer, params, clock, matrix, pointer),
})
