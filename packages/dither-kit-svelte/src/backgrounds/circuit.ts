// Circuit: the Solid layer's `Circuit` as a background spec (`spec.ts`).

import { fillOf, type PixelColor } from "@dither-ui/kit/engine/pixel.ts"
import { paintCircuit, type CircuitParams } from "@dither-ui/kit/engine/circuit.ts"
import { background, type BackgroundOptions } from "./spec"

export type CircuitProps = BackgroundOptions & {
  /** The traces, chips and vias.
   * @docs PixelColor (the traces, chips and vias)
   * @default '#a6abb1' */
  ink?: PixelColor
  /** The signals.
   * @docs PixelColor (the signals)
   * @default '#ff9632' */
  pulse?: PixelColor
  /** How much of the board carries traces, 0-1.
   * @docs number 0…1 (how much of the board carries traces) */
  density?: number
  /** Cells a second a signal travels.
   * @docs number (cells a second a signal travels) */
  speed?: number
  /** Cells between lattice nodes.
   * @docs number (cells between lattice nodes) */
  pitch?: number
}

const CELL = 3
const MAX_COLS = 320
const MAX_ROWS = 200

/** Circuit: a board printed through the dither. Chips on a lattice, traces
 * leaving their pins in straight runs with 45 degree jogs to a via or a
 * pad, and signals running every trace in the pulse ink, their tails
 * fading through the thresholds. The seed lays the board out; the signals
 * are a pure function of time. */

export const CIRCUIT = background<CircuitProps>()({
  defaults: {
    ink: "#a6abb1" as PixelColor,
    pulse: "#ff9632" as PixelColor,
    density: 0.6,
    speed: 14,
    pitch: 4,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): CircuitParams => ({
    ink: fillOf(p.ink),
    pulse: fillOf(p.pulse),
    density: p.density,
    speed: p.speed,
    pitch: p.pitch,
    seed: p.seed ?? 0,
  }),
  restart: (p) => [p.density, p.pitch],
  paint: paintCircuit,
})
