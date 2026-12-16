// SideRays: the Solid layer's `SideRays` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintRays, type RaysParams } from "@dither-ui/kit/engine/rays.ts"
import { background, type BackgroundOptions } from "./spec"

export type SideRaysProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#3DA5FF', '#7CE0FF'] */
  colors?: string[]
  side?: "left" | "right"
  rayCount?: number
  speed?: number
  spread?: number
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

export const SIDE_RAYS = background<SideRaysProps>()({
  defaults: {
    colors: ["#3DA5FF", "#7CE0FF"],
    side: "left" as "left" | "right",
    rayCount: 12,
    speed: 0.4,
    spread: 1,
    falloff: 0.6,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): RaysParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    sourceX: p.side === "right" ? 1.05 : -0.05,
    sourceY: 0.5,
    rayCount: p.rayCount,
    speed: p.speed,
    spread: p.spread,
    falloff: p.falloff,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  restart: (p) => [p.side],
  paint: paintRays,
})
