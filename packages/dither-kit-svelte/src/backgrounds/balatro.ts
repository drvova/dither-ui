// Balatro: the Solid layer's `Balatro` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintBalatro, type BalatroParams } from "@dither-ui/kit/engine/balatro.ts"
import { background, type BackgroundOptions } from "./spec"

export type BalatroProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#FF3D2E', '#FFD23D', '#27FF64'] */
  colors?: string[]
  scale?: number
  speed?: number
  /** @docs number (swirl) */
  spin?: number
  contrast?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const BALATRO = background<BalatroProps>()({
  defaults: {
    colors: ["#5227FF", "#FF3D2E", "#FFD23D", "#27FF64"],
    scale: 2,
    speed: 0.5,
    spin: 3,
    contrast: 1,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): BalatroParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    scale: p.scale,
    speed: p.speed,
    spin: p.spin,
    contrast: p.contrast,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintBalatro,
})
