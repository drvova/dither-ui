// Lightfall: the Solid layer's `Lightfall` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintLightfall, type LightfallParams } from "@dither-ui/kit/engine/lightfall.ts"
import { background, type BackgroundOptions } from "./spec"

export type LightfallProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CE0FF', '#CFFFFF'] */
  colors?: string[]
  /** @docs number (columns) */
  count?: number
  speed?: number
  trailLength?: number
  width?: number
  glow?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 260
const MAX_ROWS = 160

export const LIGHTFALL = background<LightfallProps>()({
  defaults: {
    colors: ["#5227FF", "#7CE0FF", "#CFFFFF"],
    count: 16,
    speed: 0.5,
    trailLength: 0.6,
    width: 0.06,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): LightfallParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    count: p.count,
    speed: p.speed,
    trailLength: p.trailLength,
    width: p.width,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintLightfall,
})
