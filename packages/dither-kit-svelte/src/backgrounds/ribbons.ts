// Ribbons: the Solid layer's `Ribbons` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintRibbons, type RibbonsParams } from "@dither-ui/kit/engine/ribbons.ts"
import { background, type BackgroundOptions } from "./spec"

export type RibbonsProps = BackgroundOptions & {
  /** @docs string[] (hex)
   * @default ['#5227FF', '#7CFF67', '#3DA5FF'] */
  colors?: string[]
  count?: number
  speed?: number
  thickness?: number
  amplitude?: number
  glow?: number
  mouseInteraction?: boolean
  /** @docs number (0-1) */
  opacity?: number
  /** @docs number (0-1) | boolean */
  dither?: number | boolean
  mouseStrength?: number
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const RIBBONS = background<RibbonsProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67", "#3DA5FF"],
    count: 5,
    speed: 0.5,
    thickness: 0.12,
    amplitude: 1,
    glow: 1.2,
    opacity: 1,
    dither: 1 as number | boolean,
    mouseInteraction: true,
    mouseStrength: 1,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): RibbonsParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    count: p.count,
    speed: p.speed,
    thickness: p.thickness,
    amplitude: p.amplitude,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
    mouseStrength: p.mouseStrength,
  }),
  pointer: { follows: (p) => p.mouseInteraction },
  paint: (buffer, params, clock, matrix, _dt, _elapsed, pointer) =>
    paintRibbons(buffer, params, clock, matrix, pointer),
})
