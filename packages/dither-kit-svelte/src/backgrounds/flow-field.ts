// FlowField: the Solid layer's `FlowField` as a background spec
// (`spec.ts`): its trails read the frame's step, its wrapper carries the
// edge mask and the blend.

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintFlowField, type FlowFieldParams } from "@dither-ui/kit/engine/flow-field.ts"
import { background, type BackgroundOptions } from "./spec"

export type FlowFieldProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#f4f8ff', '#c9dbff', '#7ba3ee'] */
  colors?: string[]
  count?: number
  speed?: number
  /** @docs number (noise frequency) */
  scale?: number
  /** @docs number 0…1 (trail length) */
  fade?: number
  glow?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
  /** edge fade mask on the wrapper: soft radial pool, horizontal sweep, or none. */
  mask?: "radial" | "linear" | "none"
}

const CELL = 3
const MAX_COLS = 320
const MAX_ROWS = 200

const MASKS: Record<string, string | undefined> = {
  radial: "radial-gradient(120% 120% at 50% 40%, black 45%, transparent 100%)",
  linear: "linear-gradient(to bottom, black 60%, transparent 100%)",
}

export const FLOW_FIELD = background<FlowFieldProps>()({
  defaults: {
    colors: ["#f4f8ff", "#c9dbff", "#7ba3ee"],
    count: 2400,
    speed: 0.7,
    scale: 1.4,
    fade: 0.96,
    glow: 1,
    opacity: 1,
    dither: 1 as number | boolean,
    mask: "radial" as "radial" | "linear" | "none",
    frameRate: 60,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): FlowFieldParams => ({
    colors: (p.colors.length ? p.colors : ["#f4f8ff"]).slice(0, 8).map(hexToRgb),
    count: p.count,
    speed: p.speed,
    scale: p.scale,
    fade: clamp01(p.fade),
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
    seed: p.seed ?? 1,
  }),
  restart: (p) => [p.count],
  styles: (p) => ({
    wrap: {
      "mask-image": MASKS[p.mask],
      "-webkit-mask-image": MASKS[p.mask],
      "mix-blend-mode": p.mixBlendMode,
    },
    art: {},
  }),
  paint: (buffer, params, clock, matrix, dt, elapsed) => paintFlowField(buffer, params, clock, dt, matrix, elapsed),
})
