// LineWaves: the Solid layer's `LineWaves` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintLineWaves, type LineWavesParams } from "@dither-ui/kit/engine/line-waves.ts"
import { background, type BackgroundOptions } from "./spec"

export type LineWavesProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#3DA5FF', '#7CE0FF'] */
  colors?: string[]
  count?: number
  amplitude?: number
  frequency?: number
  speed?: number
  /** @docs number (fraction of gap) */
  lineWidth?: number
  glow?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 260
const MAX_ROWS = 160

export const LINE_WAVES = background<LineWavesProps>()({
  defaults: {
    colors: ["#3DA5FF", "#7CE0FF"],
    count: 16,
    amplitude: 0.5,
    frequency: 2,
    speed: 0.5,
    lineWidth: 0.16,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): LineWavesParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    count: p.count,
    amplitude: p.amplitude,
    frequency: p.frequency,
    speed: p.speed,
    lineWidth: p.lineWidth,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintLineWaves,
})
