// DarkVeil: the Solid layer's `DarkVeil` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintDarkVeil, type DarkVeilParams } from "@dither-ui/kit/engine/dark-veil.ts"
import { background, type BackgroundOptions } from "./spec"

export type DarkVeilProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#0A0A12', '#3A2A6A', '#5227FF'] */
  colors?: string[]
  scale?: number
  speed?: number
  /** @docs number (wisp strength) */
  intensity?: number
  /** @docs number 0…1 (edge dark) */
  vignette?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const DARK_VEIL = background<DarkVeilProps>()({
  defaults: {
    colors: ["#0A0A12", "#3A2A6A", "#5227FF"],
    scale: 3,
    speed: 0.4,
    intensity: 2.5,
    vignette: 0.7,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): DarkVeilParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    scale: p.scale,
    speed: p.speed,
    intensity: p.intensity,
    vignette: p.vignette,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintDarkVeil,
})
