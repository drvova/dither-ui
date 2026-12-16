// PlasmaWave: the Solid layer's `PlasmaWave` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintPlasmaWave, type PlasmaWaveParams } from "@dither-ui/kit/engine/plasma-wave.ts"
import { background, type BackgroundOptions } from "./spec"

export type PlasmaWaveProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CFF67', '#FFD23D'] */
  colors?: string[]
  scale?: number
  speed?: number
  /** @docs number (flow direction) */
  angle?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const PLASMA_WAVE = background<PlasmaWaveProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67", "#FFD23D"],
    scale: 1,
    speed: 0.5,
    angle: 0.6,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): PlasmaWaveParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    scale: p.scale,
    speed: p.speed,
    angle: p.angle,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintPlasmaWave,
})
