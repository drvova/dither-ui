// FloatingLines: the Solid layer's `FloatingLines` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintFloatingLines, type FloatingLinesParams } from "@dither-ui/kit/engine/floating-lines.ts"
import { background, type BackgroundOptions } from "./spec"

export type FloatingLinesProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#3DA5FF', '#7CE0FF'] */
  colors?: string[]
  count?: number
  /** @docs number (bob height) */
  amplitude?: number
  speed?: number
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

export const FLOATING_LINES = background<FloatingLinesProps>()({
  defaults: {
    colors: ["#3DA5FF", "#7CE0FF"],
    count: 10,
    amplitude: 1,
    speed: 0.5,
    lineWidth: 0.012,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): FloatingLinesParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    count: p.count,
    amplitude: p.amplitude,
    speed: p.speed,
    lineWidth: p.lineWidth,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintFloatingLines,
})
