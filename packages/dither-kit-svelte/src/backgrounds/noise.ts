// Noise: the Solid layer's `Noise` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintNoiseField, type NoiseParams } from "@dither-ui/kit/engine/noise-field.ts"
import { background, type BackgroundOptions } from "./spec"

export type NoiseProps = BackgroundOptions & {
  /** @docs string[] (hex)
   * @default ['#3DA5FF', '#7CE0FF', '#FFFFFF'] */
  colors?: string[]
  speed?: number
  /** @docs number (0-1) */
  density?: number
  /** @docs number (0-1) */
  opacity?: number
}

const CELL = 3
const MAX_COLS = 300
const MAX_ROWS = 190

export const NOISE = background<NoiseProps>()({
  defaults: {
    colors: ["#3DA5FF", "#7CE0FF", "#FFFFFF"],
    speed: 1,
    density: 0.5,
    opacity: 1,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): NoiseParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    speed: p.speed,
    density: clamp01(p.density),
    opacity: clamp01(p.opacity),
  }),
  paint: paintNoiseField,
})
