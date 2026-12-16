// ColorBends: the Solid layer's `ColorBends` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintColorBends, type ColorBendsParams } from "@dither-ui/kit/engine/color-bends.ts"
import { background, type BackgroundOptions } from "./spec"

export type ColorBendsProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CFF67', '#FFD23D'] */
  colors?: string[]
  scale?: number
  /** @docs number (warp amount) */
  bend?: number
  speed?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const COLOR_BENDS = background<ColorBendsProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67", "#FFD23D"],
    scale: 2,
    bend: 0.4,
    speed: 0.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): ColorBendsParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    scale: p.scale,
    bend: p.bend,
    speed: p.speed,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintColorBends,
})
