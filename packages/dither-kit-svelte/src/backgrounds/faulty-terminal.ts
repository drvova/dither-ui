// FaultyTerminal: the Solid layer's `FaultyTerminal` as a background spec
// (`spec.ts`). It pauses on `pause`, prints at one pixel a cell, runs its
// clock at `timeScale` and fades in over its first 900ms when asked.

import { clamp01, fillOf, type PixelColor } from "@dither-ui/kit/engine/pixel.ts"
import { paintFaultyTerminal, type FaultyTerminalParams } from "@dither-ui/kit/engine/faulty-terminal.ts"
import { background, type BackgroundOptions } from "./spec"

export type FaultyTerminalProps = Omit<BackgroundOptions, "paused" | "dpr"> & {
  scale?: number
  gridMul?: [number, number]
  digitSize?: number
  timeScale?: number
  pause?: boolean
  scanlineIntensity?: number
  glitchAmount?: number
  flickerAmount?: number
  noiseAmp?: number
  /** @docs number (px) */
  chromaticAberration?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
  curvature?: number
  /** @docs PixelColor (hex or seed) */
  tint?: PixelColor
  mouseReact?: boolean
  mouseStrength?: number
  pageLoadAnimation?: boolean
  brightness?: number
}

// A background cell of ~3px keeps the fbm affordable; low caps because the
// wall is decorative and the pixelated upscale is part of the look.
const CELL = 3
const MAX_COLS = 220
const MAX_ROWS = 140

export const FAULTY_TERMINAL = background<FaultyTerminalProps>()({
  defaults: {
    scale: 1.5,
    gridMul: [2, 1] as [number, number],
    digitSize: 1.2,
    timeScale: 1,
    pause: false,
    scanlineIntensity: 1,
    glitchAmount: 1,
    flickerAmount: 1,
    noiseAmp: 1,
    chromaticAberration: 0,
    dither: 0 as number | boolean,
    curvature: 0,
    tint: "#ffffff" as PixelColor,
    mouseReact: true,
    mouseStrength: 0.5,
    pageLoadAnimation: false,
    brightness: 1,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p) => ({
    terminal: {
      scale: p.scale,
      gridMulX: p.gridMul[0],
      gridMulY: p.gridMul[1],
      digitSize: p.digitSize,
      scanlineIntensity: p.scanlineIntensity,
      glitchAmount: p.glitchAmount,
      flickerAmount: p.flickerAmount,
      noiseAmp: p.noiseAmp,
      chromaticAberration: p.chromaticAberration,
      dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
      curvature: p.curvature,
      tint: fillOf(p.tint),
      brightness: p.brightness,
      mouseStrength: p.mouseStrength,
    } satisfies FaultyTerminalParams,
    fadesIn: p.pageLoadAnimation,
  }),
  restart: (p) => [p.pageLoadAnimation],
  paused: (p) => p.pause,
  dpr: () => 1,
  timeScale: (p) => p.timeScale,
  staticClock: 3,
  pointer: { follows: (p) => p.mouseReact },
  paint: (buffer, params, clock, matrix, _dt, elapsed, pointer) =>
    paintFaultyTerminal(buffer, params.terminal, clock, matrix, pointer, params.fadesIn ? clamp01(elapsed / 900) : 1),
})
