// Silk: the kit's `Silk` background as a spec (`spec.ts`).

import { clamp01 } from "../../engine/pixel.ts"
import { hexToRgb } from "../../engine/palette.ts"
import { paintSilk, type SilkParams } from "../../engine/silk.ts"
import { background, type BackgroundOptions } from "./spec"

export type SilkProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#5227FF', '#7CFF67', '#5227FF'] */
  colors?: string[]
  scale?: number
  speed?: number
  noiseIntensity?: number
  /** @docs number (radians) */
  rotation?: number
  sharpness?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const SILK = background<SilkProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67", "#5227FF"],
    scale: 2,
    speed: 0.5,
    noiseIntensity: 1,
    rotation: 0.6,
    sharpness: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): SilkParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    scale: p.scale,
    speed: p.speed,
    noiseIntensity: p.noiseIntensity,
    rotation: p.rotation,
    sharpness: p.sharpness,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintSilk,
})
