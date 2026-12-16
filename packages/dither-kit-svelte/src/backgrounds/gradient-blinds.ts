// GradientBlinds: the Solid layer's `GradientBlinds` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintGradientBlinds, type GradientBlindsParams } from "@dither-ui/kit/engine/gradient-blinds.ts"
import { background, type BackgroundOptions } from "./spec"

export type GradientBlindsProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#FF3D2E', '#FFD23D'] */
  colors?: string[]
  /** @docs number (slats) */
  count?: number
  /** @docs number (radians) */
  angle?: number
  speed?: number
  /** @docs number 0…1 (slat spacing) */
  gap?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const GRADIENT_BLINDS = background<GradientBlindsProps>()({
  defaults: {
    colors: ["#5227FF", "#FF3D2E", "#FFD23D"],
    count: 8,
    angle: 0.3,
    speed: 0.5,
    gap: 0.15,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): GradientBlindsParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    count: p.count,
    angle: p.angle,
    speed: p.speed,
    gap: p.gap,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintGradientBlinds,
})
