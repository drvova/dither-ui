// EvilEye: the Solid layer's `EvilEye` as a background spec (`spec.ts`).

import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
import { hexToRgb } from "@dither-ui/kit/engine/palette.ts"
import { paintEvilEye, type EvilEyeParams } from "@dither-ui/kit/engine/evil-eye.ts"
import { background, type BackgroundOptions } from "./spec"

export type EvilEyeProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#0A0A0A', '#FF3D2E', '#FFD23D'] */
  colors?: string[]
  size?: number
  /** @docs number (blink/iris) */
  speed?: number
  /** @docs number 0…1 */
  pupilSize?: number
  glow?: number
  mouseInteraction?: boolean
  mouseStrength?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 4
const MAX_COLS = 240
const MAX_ROWS = 150

export const EVIL_EYE = background<EvilEyeProps>()({
  defaults: {
    colors: ["#0A0A0A", "#FF3D2E", "#FFD23D"],
    size: 0.55,
    speed: 0.5,
    pupilSize: 0.4,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
    mouseInteraction: true,
    mouseStrength: 1,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): EvilEyeParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    size: p.size,
    speed: p.speed,
    pupilSize: p.pupilSize,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
    mouseStrength: p.mouseStrength,
  }),
  pointer: { follows: (p) => p.mouseInteraction },
  paint: (buffer, params, clock, matrix, _dt, _elapsed, pointer) =>
    paintEvilEye(buffer, params, clock, matrix, pointer),
})
