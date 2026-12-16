// Lightning: the Solid layer's `Lightning` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintLightning, type LightningParams } from "@dither-ui/kit/engine/lightning.ts"
import { background, type BackgroundOptions } from "./spec"

export type LightningProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CE0FF', '#FFFFFF'] */
  colors?: string[]
  bolts?: number
  speed?: number
  /** @docs number (path wander) */
  jitter?: number
  /** @docs number (bolt thickness) */
  width?: number
  glow?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const LIGHTNING = background<LightningProps>()({
  defaults: {
    colors: ["#5227FF", "#7CE0FF", "#FFFFFF"],
    bolts: 3,
    speed: 0.5,
    jitter: 0.3,
    width: 0.03,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): LightningParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    bolts: p.bolts,
    speed: p.speed,
    jitter: p.jitter,
    width: p.width,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintLightning,
})
