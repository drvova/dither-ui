// Dither: the Solid layer's `Dither` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintDitherBg, type DitherBgParams } from "@dither-ui/kit/engine/dither-bg.ts"
import { background, type BackgroundOptions } from "./spec"

export type DitherProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#7CFF67', '#5227FF'] */
  colors?: string[]
  scale?: number
  speed?: number
  /** @docs number 0…1 */
  opacity?: number
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const DITHER = background<DitherProps>()({
  defaults: {
    colors: ["#7CFF67", "#5227FF"],
    scale: 3,
    speed: 0.5,
    opacity: 1,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): DitherBgParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    scale: p.scale,
    speed: p.speed,
    opacity: clamp01(p.opacity),
  }),
  paint: paintDitherBg,
})
