// Beams: the Solid layer's `Beams` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintBeams, type BeamsParams } from "@dither-ui/kit/engine/beams.ts"
import { background, type BackgroundOptions } from "./spec"

export type BeamsProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CFF67'] */
  colors?: string[]
  count?: number
  /** @docs number (radians) */
  angle?: number
  speed?: number
  /** @docs number (higher = thinner) */
  sharpness?: number
  glow?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const BEAMS = background<BeamsProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67"],
    count: 6,
    angle: 0.6,
    speed: 0.5,
    sharpness: 3,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): BeamsParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    count: p.count,
    angle: p.angle,
    speed: p.speed,
    sharpness: p.sharpness,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintBeams,
})
