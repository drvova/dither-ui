// Waves: the Solid layer's `Waves` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintWaves, type WavesParams } from "@dither-ui/kit/engine/waves.ts"
import { background, type BackgroundOptions } from "./spec"

export type WavesProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CFF67'] */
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
  mouseInteraction?: boolean
  mouseStrength?: number
}

const CELL = 4
const MAX_COLS = 260
const MAX_ROWS = 160

export const WAVES = background<WavesProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67"],
    count: 14,
    amplitude: 0.5,
    frequency: 2,
    speed: 0.5,
    lineWidth: 0.18,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
    mouseInteraction: true,
    mouseStrength: 0.6,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): WavesParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    count: p.count,
    amplitude: p.amplitude,
    frequency: p.frequency,
    speed: p.speed,
    lineWidth: p.lineWidth,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
    mouseStrength: p.mouseStrength,
  }),
  pointer: { follows: (p) => p.mouseInteraction },
  paint: (buffer, params, clock, matrix, _dt, _elapsed, pointer) => paintWaves(buffer, params, clock, matrix, pointer),
})
