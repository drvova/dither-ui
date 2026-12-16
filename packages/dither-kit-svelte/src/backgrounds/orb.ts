// Orb: the Solid layer's `Orb` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintOrb, type OrbParams } from "@dither-ui/kit/engine/orb.ts"
import { background, type BackgroundOptions } from "./spec"

export type OrbProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CFF67', '#CFFFDF'] */
  colors?: string[]
  /** @docs number 0…1 (radius) */
  size?: number
  speed?: number
  /** @docs number (rim wobble) */
  noiseAmount?: number
  glow?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const ORB = background<OrbProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67", "#CFFFDF"],
    size: 0.5,
    speed: 0.5,
    noiseAmount: 1,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): OrbParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    size: p.size,
    speed: p.speed,
    noiseAmount: p.noiseAmount,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintOrb,
})
