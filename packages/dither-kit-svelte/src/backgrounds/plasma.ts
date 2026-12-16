// Plasma: the Solid layer's `Plasma` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintPlasma, type PlasmaParams } from "@dither-ui/kit/engine/plasma.ts"
import { background, type BackgroundOptions } from "./spec"

export type PlasmaProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CFF67', '#FFD23D'] */
  colors?: string[]
  scale?: number
  speed?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const PLASMA = background<PlasmaProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67", "#FFD23D"],
    scale: 1,
    speed: 0.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): PlasmaParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    scale: p.scale,
    speed: p.speed,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintPlasma,
})
