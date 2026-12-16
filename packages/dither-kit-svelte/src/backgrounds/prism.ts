// Prism: the Solid layer's `Prism` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { paintPrism, type PrismParams } from "@dither-ui/kit/engine/prism.ts"
import { background, type BackgroundOptions } from "./spec"

export type PrismProps = BackgroundOptions & {
  /** @docs number (fan half-angle) */
  spread?: number
  speed?: number
  /** @docs number 0…1 */
  saturation?: number
  /** @docs number 0…1 */
  brightness?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const PRISM = background<PrismProps>()({
  defaults: {
    spread: 0.6,
    speed: 0.5,
    saturation: 0.9,
    brightness: 1,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): PrismParams => ({
    spread: p.spread,
    speed: p.speed,
    saturation: p.saturation,
    brightness: p.brightness,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintPrism,
})
