// PrismaticBurst: the Solid layer's `PrismaticBurst` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { paintPrismaticBurst, type PrismaticBurstParams } from "@dither-ui/kit/engine/prismatic-burst.ts"
import { background, type BackgroundOptions } from "./spec"

export type PrismaticBurstProps = BackgroundOptions & {
  rays?: number
  speed?: number
  /** @docs number (ray sharpness) */
  spread?: number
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

export const PRISMATIC_BURST = background<PrismaticBurstProps>()({
  defaults: {
    rays: 8,
    speed: 0.5,
    spread: 2,
    saturation: 0.9,
    brightness: 1,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): PrismaticBurstParams => ({
    rays: p.rays,
    speed: p.speed,
    spread: p.spread,
    saturation: p.saturation,
    brightness: p.brightness,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintPrismaticBurst,
})
