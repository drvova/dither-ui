// Cubes: the Solid layer's `Cubes` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintCubes, type CubesParams } from "@dither-ui/kit/engine/cubes.ts"
import { background, type BackgroundOptions } from "./spec"

export type CubesProps = BackgroundOptions & {
  /** @docs string[] (hex)
   * @default ['#5227FF', '#7CFF67', '#CFFFDF'] */
  colors?: string[]
  scale?: number
  speed?: number
  /** @docs number (0-1) */
  opacity?: number
  /** @docs number (0-1) | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const CUBES = background<CubesProps>()({
  defaults: {
    colors: ["#5227FF", "#7CFF67", "#CFFFDF"],
    scale: 6,
    speed: 0.4,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): CubesParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    scale: p.scale,
    speed: p.speed,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintCubes,
})
