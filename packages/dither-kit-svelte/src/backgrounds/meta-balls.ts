// MetaBalls: the Solid layer's `MetaBalls` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintMetaBalls, type MetaBallsParams } from "@dither-ui/kit/engine/meta-balls.ts"
import { background, type BackgroundOptions } from "./spec"

export type MetaBallsProps = BackgroundOptions & {
  /** @docs string[] (hex)
   * @default ['#5227FF', '#7CFF67', '#3DA5FF'] */
  colors?: string[]
  count?: number
  speed?: number
  ballSize?: number
  glow?: number
  mouseInteraction?: boolean
  /** @docs number (0-1) */
  opacity?: number
  /** @docs number (0-1) | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const META_BALLS = background<MetaBallsProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67", "#3DA5FF"],
    count: 6,
    speed: 1,
    ballSize: 1,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
    mouseInteraction: true,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): MetaBallsParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    count: p.count,
    speed: p.speed,
    ballSize: p.ballSize,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  pointer: { follows: (p) => p.mouseInteraction },
  paint: (buffer, params, clock, matrix, _dt, _elapsed, pointer) =>
    paintMetaBalls(buffer, params, clock, matrix, pointer),
})
