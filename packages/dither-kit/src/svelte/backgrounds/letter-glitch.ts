// LetterGlitch: the kit's `LetterGlitch` background as a spec (`spec.ts`).

import { clamp01 } from "../../engine/pixel.ts"
import { hexToRgb } from "../../engine/palette.ts"
import { paintLetterGlitch, type LetterGlitchParams } from "../../engine/letter-glitch.ts"
import { background, type BackgroundOptions } from "./spec"

export type LetterGlitchProps = BackgroundOptions & {
  /** @docs string[] (≤ 8 hex)
   * @default ['#0A3A1A', '#27FF64', '#CFFFDF'] */
  colors?: string[]
  columns?: number
  speed?: number
  /** @docs number 0…1 */
  trailLength?: number
  glow?: number
  /** @docs number 0…1 */
  opacity?: number
  /** @docs number 0…1 | boolean */
  dither?: number | boolean
}

const CELL = 3
const MAX_COLS = 260
const MAX_ROWS = 170

export const LETTER_GLITCH = background<LetterGlitchProps>()({
  defaults: {
    colors: ["#0A3A1A", "#27FF64", "#CFFFDF"],
    columns: 24,
    speed: 0.6,
    trailLength: 0.5,
    glow: 1.5,
    opacity: 1,
    dither: 1 as number | boolean,
  },
  cell: CELL,
  maxCols: MAX_COLS,
  maxRows: MAX_ROWS,
  params: (p): LetterGlitchParams => ({
    colors: (p.colors.length ? p.colors : ["#ffffff"]).slice(0, 8).map(hexToRgb),
    columns: p.columns,
    speed: p.speed,
    trailLength: p.trailLength,
    glow: p.glow,
    opacity: clamp01(p.opacity),
    dither: p.dither === true ? 1 : p.dither === false ? 0 : clamp01(p.dither),
  }),
  paint: paintLetterGlitch,
})
