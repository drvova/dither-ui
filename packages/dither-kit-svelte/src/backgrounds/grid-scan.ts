// GridScan: the Solid layer's `GridScan` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintGridScan, type GridScanParams } from "@dither-ui/kit/engine/grid-scan.ts"
import { background, type BackgroundOptions } from "./spec"

export type GridScanProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#27FF64', '#7CFF67'] */
  colors?: string[]
  /** @docs number (cells) */
  count?: number
  speed?: number
  lineWidth?: number
  /** @docs number (bar softness) */
  scanWidth?: number
  glow?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 3
const MAX_COLS = 260
const MAX_ROWS = 170

export const GRID_SCAN = background<GridScanProps>()({
  defaults: {
    colors: ["#27FF64", "#7CFF67"],
    count: 16,
    speed: 0.5,
    lineWidth: 0.05,
    scanWidth: 0.12,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): GridScanParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    count: p.count,
    speed: p.speed,
    lineWidth: p.lineWidth,
    scanWidth: p.scanWidth,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintGridScan,
})
