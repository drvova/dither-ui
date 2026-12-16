// Grainient: the Solid layer's `Grainient` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintGrainient, type GrainientParams } from "@dither-ui/kit/engine/grainient.ts"
import { background, type BackgroundOptions } from "./spec"

export type GrainientProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CFF67'] */
  colors?: string[]
  /** @docs number (gradient direction) */
  angle?: number
  /** @docs number (noise amount) */
  grain?: number
  speed?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const GRAINIENT = background<GrainientProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67"],
    angle: 0.6,
    grain: 0.4,
    speed: 0.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): GrainientParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    angle: p.angle,
    grain: p.grain,
    speed: p.speed,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintGrainient,
})
