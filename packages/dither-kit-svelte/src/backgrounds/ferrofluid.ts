// Ferrofluid: the Solid layer's `Ferrofluid` as a background spec
// (`spec.ts`). The pointer it is handed eases toward the real one over
// `mouseDampening` seconds.

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintFerrofluid, type FerrofluidParams } from "@dither-ui/kit/engine/ferrofluid.ts"
import { background, type BackgroundOptions } from "./spec"

export type FlowDirection = "up" | "down" | "left" | "right"

// Sampling drift is the negative of the on-screen direction: to make blobs
// travel down the screen, the field is read from the row above.
const FLOW_VEC: Record<FlowDirection, [number, number]> = {
  up: [0, 1],
  down: [0, -1],
  left: [1, 0],
  right: [-1, 0],
}

export type FerrofluidProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#27FF64', '#7CFF67', '#A8FFB6'] */
  colors?: string[]
  speed?: number
  scale?: number
  turbulence?: number
  fluidity?: number
  rimWidth?: number
  sharpness?: number
  shimmer?: number
  glow?: number
  flowDirection?: FlowDirection
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
  mouseInteraction?: boolean
  mouseStrength?: number
  mouseRadius?: number
  /** @docs number (s) */
  mouseDampening?: number
}

// A ~4px backing cell keeps the fbm affordable; dpr scales it for sharpness.
const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const FERROFLUID = background<FerrofluidProps>()({
  defaults: {
    colors: ["#27FF64", "#7CFF67", "#A8FFB6"],
    speed: 0.5,
    scale: 1.6,
    turbulence: 1,
    fluidity: 0.1,
    rimWidth: 0.2,
    sharpness: 2.5,
    shimmer: 1.5,
    glow: 2,
    flowDirection: "down" as FlowDirection,
    opacity: 1,
    dither: 1 as number | boolean,
    mouseInteraction: true,
    mouseStrength: 1,
    mouseRadius: 0.35,
    mouseDampening: 0.15,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): FerrofluidParams => {
    const flow = FLOW_VEC[p.flowDirection]
    return {
      colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
      speed: p.speed,
      scale: p.scale,
      turbulence: p.turbulence,
      fluidity: p.fluidity,
      rimWidth: p.rimWidth,
      sharpness: p.sharpness,
      shimmer: p.shimmer,
      glow: p.glow,
      flowX: flow[0],
      flowY: flow[1],
      opacity: clamp01(p.opacity),
      dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
      mouseStrength: p.mouseStrength,
      mouseRadius: p.mouseRadius,
    }
  },
  pointer: {
    follows: (p) => p.mouseInteraction,
    dampening: (p) => p.mouseDampening,
  },
  paint: (buffer, params, clock, matrix, _dt, _elapsed, pointer) =>
    paintFerrofluid(buffer, params, clock, matrix, pointer),
})
