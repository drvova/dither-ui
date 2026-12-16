// PixelSnow: the Solid layer's `PixelSnow` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintPixelSnow, type PixelSnowParams } from "@dither-ui/kit/engine/pixel-snow.ts"
import { background, type BackgroundOptions } from "./spec"

export type PixelSnowProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#CFF6FF', '#7CE0FF'] */
  colors?: string[]
  /** @docs number (flakes across) */
  density?: number
  speed?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 3
const MAX_COLS = 260
const MAX_ROWS = 170

export const PIXEL_SNOW = background<PixelSnowProps>()({
  defaults: {
    colors: ["#CFF6FF", "#7CE0FF"],
    density: 30,
    speed: 0.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): PixelSnowParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    density: p.density,
    speed: p.speed,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintPixelSnow,
})
