// LaserFlow: the Solid layer's `LaserFlow` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintLaserFlow, type LaserFlowParams } from "@dither-ui/kit/engine/laser-flow.ts"
import { background, type BackgroundOptions } from "./spec"

export type LaserFlowProps = BackgroundOptions & {
  /** @docs string[] (hex)
   * @default ['#FF3D2E', '#FFD23D', '#FFFFFF'] */
  colors?: string[]
  count?: number
  speed?: number
  beamWidth?: number
  glow?: number
  /** @docs number (0-1) */
  opacity?: number
  /** @docs number (0-1) | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const LASER_FLOW = background<LaserFlowProps>()({
  defaults: {
    colors: ["#FF3D2E", "#FFD23D", "#FFFFFF"],
    count: 4,
    speed: 0.6,
    beamWidth: 0.02,
    glow: 1,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): LaserFlowParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    count: p.count,
    speed: p.speed,
    beamWidth: p.beamWidth,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintLaserFlow,
})
