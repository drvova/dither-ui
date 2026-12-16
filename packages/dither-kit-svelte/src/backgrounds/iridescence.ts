// Iridescence: the Solid layer's `Iridescence` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { paintIridescence, type IridescenceParams } from "@dither-ui/kit/engine/iridescence.ts"
import { background, type BackgroundOptions } from "./spec"

export type IridescenceProps = BackgroundOptions & {
  scale?: number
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

export const IRIDESCENCE = background<IridescenceProps>()({
  defaults: {
    scale: 2,
    speed: 0.5,
    saturation: 0.85,
    brightness: 0.9,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): IridescenceParams => ({
    scale: p.scale,
    speed: p.speed,
    saturation: p.saturation,
    brightness: p.brightness,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintIridescence,
})
