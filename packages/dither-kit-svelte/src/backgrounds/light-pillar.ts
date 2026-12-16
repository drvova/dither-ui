// LightPillar: the Solid layer's `LightPillar` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintLightPillar, type LightPillarParams } from "@dither-ui/kit/engine/light-pillar.ts"
import { background, type BackgroundOptions } from "./spec"

export type LightPillarProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CFF67'] */
  colors?: string[]
  count?: number
  speed?: number
  /** @docs number 0…1 (pillar thickness) */
  width?: number
  glow?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const LIGHT_PILLAR = background<LightPillarProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67"],
    count: 8,
    speed: 0.5,
    width: 0.4,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): LightPillarParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    count: p.count,
    speed: p.speed,
    width: p.width,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintLightPillar,
})
