// Aurora: the Solid layer's `Aurora` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintAurora, type AuroraParams } from "@dither-ui/kit/engine/aurora.ts"
import { background, type BackgroundOptions } from "./spec"

export type AuroraProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CFF67', '#5227FF'] */
  colors?: string[]
  amplitude?: number
  /** @docs number 0…1 */
  blend?: number
  speed?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const AURORA = background<AuroraProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67", "#5227FF"],
    amplitude: 1,
    blend: 0.5,
    speed: 0.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): AuroraParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    amplitude: p.amplitude,
    blend: p.blend,
    speed: p.speed,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintAurora,
})
