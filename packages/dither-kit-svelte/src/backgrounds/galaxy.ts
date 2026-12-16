// Galaxy: the Solid layer's `Galaxy` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintGalaxy, type GalaxyParams } from "@dither-ui/kit/engine/galaxy.ts"
import { background, type BackgroundOptions } from "./spec"

export type GalaxyProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#3DA5FF', '#A8FFB6', '#FFFFFF'] */
  colors?: string[]
  arms?: number
  /** @docs number (arm winding) */
  twist?: number
  speed?: number
  /** @docs number 0…1 (star count) */
  density?: number
  glow?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 3
const MAX_COLS = 260
const MAX_ROWS = 170

export const GALAXY = background<GalaxyProps>()({
  defaults: {
    colors: ["#3DA5FF", "#A8FFB6", "#FFFFFF"],
    arms: 3,
    twist: 8,
    speed: 0.5,
    density: 0.6,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): GalaxyParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    arms: p.arms,
    twist: p.twist,
    speed: p.speed,
    density: p.density,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintGalaxy,
})
