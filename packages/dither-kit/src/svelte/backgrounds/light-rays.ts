// LightRays: the kit's `LightRays` background as a spec (`spec.ts`).

import { clamp01 } from "../../engine/pixel.ts"
import { hexToRgb } from "../../engine/palette.ts"
import { paintRays, type RaysParams } from "../../engine/rays.ts"
import { background, type BackgroundOptions } from "./spec"

export type LightRaysProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#FFD23D', '#FF8A3D'] */
  colors?: string[]
  rayCount?: number
  speed?: number
  /** @docs number (fbm jitter) */
  spread?: number
  /** @docs number (distance fade) */
  falloff?: number
  glow?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 260
const MAX_ROWS = 160

export const LIGHT_RAYS = background<LightRaysProps>()({
  defaults: {
    colors: ["#FFD23D", "#FF8A3D"],
    rayCount: 16,
    speed: 0.4,
    spread: 1.2,
    falloff: 0.7,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): RaysParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    sourceX: 0.5,
    sourceY: -0.05,
    rayCount: p.rayCount,
    speed: p.speed,
    spread: p.spread,
    falloff: p.falloff,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintRays,
})
