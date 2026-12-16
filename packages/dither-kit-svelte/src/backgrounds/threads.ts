// Threads: the Solid layer's `Threads` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintThreads, type ThreadsParams } from "@dither-ui/kit/engine/threads.ts"
import { background, type BackgroundOptions } from "./spec"

export type ThreadsProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CFF67'] */
  colors?: string[]
  count?: number
  amplitude?: number
  distortion?: number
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

export const THREADS = background<ThreadsProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67"],
    count: 22,
    amplitude: 0.6,
    distortion: 2,
    speed: 0.5,
    lineWidth: 0.14,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): ThreadsParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    count: p.count,
    amplitude: p.amplitude,
    distortion: p.distortion,
    speed: p.speed,
    lineWidth: p.lineWidth,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintThreads,
})
