// RadarSweep: the Solid layer's `RadarSweep` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintRadar, type RadarParams } from "@dither-ui/kit/engine/radar.ts"
import { background, type BackgroundOptions } from "./spec"

export type RadarSweepProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#27FF64', '#7CFF67'] */
  colors?: string[]
  rings?: number
  /** @docs number (sweep rad/s) */
  speed?: number
  /** @docs number (trail length) */
  sweepWidth?: number
  glow?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const RADAR_SWEEP = background<RadarSweepProps>()({
  defaults: {
    colors: ["#27FF64", "#7CFF67"],
    rings: 4,
    speed: 1,
    sweepWidth: 0.6,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): RadarParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    rings: p.rings,
    speed: p.speed,
    sweepWidth: p.sweepWidth,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintRadar,
})
