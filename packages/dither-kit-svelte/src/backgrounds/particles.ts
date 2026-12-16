// Particles: the Solid layer's `Particles` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintParticles, type ParticlesParams } from "@dither-ui/kit/engine/particles.ts"
import { background, type BackgroundOptions } from "./spec"

export type ParticlesProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#3DA5FF', '#7CFF67', '#FFFFFF'] */
  colors?: string[]
  count?: number
  speed?: number
  particleSize?: number
  glow?: number
  mouseInteraction?: boolean
  mouseStrength?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 3
const MAX_COLS = 260
const MAX_ROWS = 170

export const PARTICLES = background<ParticlesProps>()({
  defaults: {
    colors: ["#3DA5FF", "#7CFF67", "#FFFFFF"],
    count: 20,
    speed: 0.5,
    particleSize: 0.7,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
    mouseInteraction: true,
    mouseStrength: 1,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): ParticlesParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    count: p.count,
    speed: p.speed,
    particleSize: p.particleSize,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
    mouseStrength: p.mouseStrength,
  }),
  pointer: { follows: (p) => p.mouseInteraction },
  paint: (buffer, params, clock, matrix, _dt, _elapsed, pointer) =>
    paintParticles(buffer, params, clock, matrix, pointer),
})
