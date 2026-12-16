// PixelBlast: the Solid layer's `PixelBlast` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintPixelBlast, type PixelBlastParams } from "@dither-ui/kit/engine/pixel-blast.ts"
import { background, type BackgroundOptions } from "./spec"

export type PixelBlastProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#FF3D2E', '#FFD23D'] */
  colors?: string[]
  /** @docs number (rings) */
  waves?: number
  speed?: number
  /** @docs number (block density) */
  pixels?: number
  glow?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 3
const MAX_COLS = 260
const MAX_ROWS = 170

export const PIXEL_BLAST = background<PixelBlastProps>()({
  defaults: {
    colors: ["#5227FF", "#FF3D2E", "#FFD23D"],
    waves: 3,
    speed: 0.5,
    pixels: 40,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): PixelBlastParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    waves: p.waves,
    speed: p.speed,
    pixels: p.pixels,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintPixelBlast,
})
