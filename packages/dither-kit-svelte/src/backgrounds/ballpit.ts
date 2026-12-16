// Ballpit: the Solid layer's `Ballpit` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintBallpit, type BallpitParams } from "@dither-ui/kit/engine/ballpit.ts"
import { background, type BackgroundOptions } from "./spec"

export type BallpitProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CFF67', '#FF3D2E'] */
  colors?: string[]
  /** @docs number (balls across) */
  count?: number
  speed?: number
  ballSize?: number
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

export const BALLPIT = background<BallpitProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67", "#FF3D2E"],
    count: 12,
    speed: 0.5,
    ballSize: 0.8,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
    mouseInteraction: true,
    mouseStrength: 1,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): BallpitParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    count: p.count,
    speed: p.speed,
    ballSize: p.ballSize,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
    mouseStrength: p.mouseStrength,
  }),
  pointer: { follows: (p) => p.mouseInteraction },
  paint: (buffer, params, clock, matrix, _dt, _elapsed, pointer) =>
    paintBallpit(buffer, params, clock, matrix, pointer),
})
