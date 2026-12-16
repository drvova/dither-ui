// Strands: the kit's `Strands` background as a spec (`spec.ts`).

import { clamp01 } from "../../engine/pixel.ts"
import { hexToRgb } from "../../engine/palette.ts"
import { paintStrands, type StrandsParams } from "../../engine/strands.ts"
import { background, type BackgroundOptions } from "./spec"

export type StrandsProps = BackgroundOptions & {
  /** @docs string[] (hex)
   * @default ['#5227FF', '#7CE0FF'] */
  colors?: string[]
  count?: number
  speed?: number
  sway?: number
  lineWidth?: number
  glow?: number
  /** @docs number (0-1) */
  opacity?: number
  /** @docs number (0-1) | boolean */
  dither?: number | boolean
}

const CELL = 3
const MAX_COLS = 320
const MAX_ROWS = 200

export const STRANDS = background<StrandsProps>()({
  defaults: {
    colors: ["#5227FF", "#7CE0FF"],
    count: 40,
    speed: 0.4,
    sway: 0.15,
    lineWidth: 0.01,
    glow: 1,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): StrandsParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    count: p.count,
    speed: p.speed,
    sway: p.sway,
    lineWidth: p.lineWidth,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintStrands,
})
