// SoftAurora: the Solid layer's `SoftAurora` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintSoftAurora, type SoftAuroraParams } from "@dither-ui/kit/engine/soft-aurora.ts"
import { background, type BackgroundOptions } from "./spec"

export type SoftAuroraProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CFF67', '#A8FFB6'] */
  colors?: string[]
  bands?: number
  amplitude?: number
  /** @docs number 0…1 (softness) */
  blend?: number
  speed?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
  /** @docs number 0…1 */
  opacity?: number
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const SOFT_AURORA = background<SoftAuroraProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67", "#A8FFB6"],
    bands: 3,
    amplitude: 1,
    blend: 0.6,
    speed: 0.4,
    opacity: 1,
    dither: 0.5 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): SoftAuroraParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    bands: p.bands,
    amplitude: p.amplitude,
    blend: p.blend,
    speed: p.speed,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintSoftAurora,
})
