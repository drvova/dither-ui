// Hyperspeed: the Solid layer's `Hyperspeed` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintHyperspeed, type HyperspeedParams } from "@dither-ui/kit/engine/hyperspeed.ts"
import { background, type BackgroundOptions } from "./spec"

export type HyperspeedProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#3DA5FF', '#7CE0FF', '#FFFFFF'] */
  colors?: string[]
  /** @docs number (lanes) */
  count?: number
  speed?: number
  streakLength?: number
  glow?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const HYPERSPEED = background<HyperspeedProps>()({
  defaults: {
    colors: ["#3DA5FF", "#7CE0FF", "#FFFFFF"],
    count: 24,
    speed: 0.5,
    streakLength: 0.5,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): HyperspeedParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    count: p.count,
    speed: p.speed,
    streakLength: p.streakLength,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintHyperspeed,
})
