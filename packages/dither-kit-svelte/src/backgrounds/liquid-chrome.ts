// LiquidChrome: the Solid layer's `LiquidChrome` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintLiquidChrome, type LiquidChromeParams } from "@dither-ui/kit/engine/liquid-chrome.ts"
import { background, type BackgroundOptions } from "./spec"

export type LiquidChromeProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#1A1A22', '#8890A0', '#E8ECF4'] */
  colors?: string[]
  scale?: number
  speed?: number
  /** @docs number (fold amount) */
  distortion?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const LIQUID_CHROME = background<LiquidChromeProps>()({
  defaults: {
    colors: ["#1A1A22", "#8890A0", "#E8ECF4"],
    scale: 2,
    speed: 0.4,
    distortion: 1,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): LiquidChromeParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    scale: p.scale,
    speed: p.speed,
    distortion: p.distortion,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintLiquidChrome,
})
