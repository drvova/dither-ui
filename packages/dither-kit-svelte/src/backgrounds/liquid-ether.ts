// LiquidEther: the Solid layer's `LiquidEther` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintLiquidEther, type LiquidEtherParams } from "@dither-ui/kit/engine/liquid-ether.ts"
import { background, type BackgroundOptions } from "./spec"

export type LiquidEtherProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CFF67', '#3DA5FF'] */
  colors?: string[]
  scale?: number
  speed?: number
  /** @docs number (advection) */
  flow?: number
  mouseInteraction?: boolean
  mouseStrength?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const LIQUID_ETHER = background<LiquidEtherProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67", "#3DA5FF"],
    scale: 2,
    speed: 0.5,
    flow: 1,
    opacity: 1,
    dither: 1 as number | boolean,
    mouseInteraction: true,
    mouseStrength: 1,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): LiquidEtherParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    scale: p.scale,
    speed: p.speed,
    flow: p.flow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
    mouseStrength: p.mouseStrength,
  }),
  pointer: { follows: (p) => p.mouseInteraction },
  paint: (buffer, params, clock, matrix, _dt, _elapsed, pointer) =>
    paintLiquidEther(buffer, params, clock, matrix, pointer),
})
