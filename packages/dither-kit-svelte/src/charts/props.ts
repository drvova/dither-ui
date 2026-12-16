// The chart family's props: what a reader imports beside the components
// (`tsc` sees no named export of a `.svelte` file). The Solid layer's, with
// a snippet where it takes JSX and Svelte's own element attributes on a
// root.

import type { Snippet } from "svelte"
import type { HTMLAttributes } from "svelte/elements"
import type { ChartConfig, Margins, SeriesKind, StrokeVariant } from "@dither-ui/kit/engine/chart-types.ts"
import type { BloomInput, EasingInput, VariantInput } from "@dither-ui/kit/engine/dither-paint.ts"
import type { DotVariant } from "@dither-ui/kit/engine/dot-paint.ts"
import type { DitherColor } from "@dither-ui/kit/engine/palette.ts"
import type { PrecompiledDither } from "@dither-ui/kit/engine/precompile.ts"
import type { StackType } from "@dither-ui/kit/engine/scales.ts"

export type {
  AreaVariant,
  ChartConfig,
  ChartType,
  Margins,
  SeriesKind,
  StrokeVariant,
} from "@dither-ui/kit/engine/chart-types.ts"

type Row = Record<string, unknown>

type CartesianOwnProps = {
  /** @default required */
  data: Row[]
  /** @default required */
  config: ChartConfig
  /** @default "default" */
  stackType?: StackType
  /** @default {} */
  margins?: Partial<Margins>
  /** @default undefined */
  class?: string
  /** @default true */
  interactive?: boolean
  /** @default true */
  animate?: boolean
  /** Master seed — derives duration, delay, easing, stagger, sparkle
   * character and bloom for every prop the consumer left unset.
   * @default undefined */
  seed?: number
  /** Dedicated edge-effect seed — pins the live-edge motion independent of
   * the master seed. Unset: falls back to the master seed, then sparkle.
   * @docs number (its own edge-motion seed)
   * @default seed / sparkle */
  effect?: number
  /** @docs number (ms)
   * @default seed / 900 */
  animationDuration?: number
  /** @docs number (ms)
   * @default seed / 0 */
  animationDelay?: number
  /** @docs name | bezier tuple | number
   * @default seed / chart default */
  easing?: EasingInput
  /** @default true */
  sparkles?: boolean
  /** @default true */
  hoverLift?: boolean
  /** @default seed / 0.55 */
  stagger?: number
  /** @docs number (px)
   * @default 2 */
  cell?: number
  /** @default seed / 1 */
  sparkleDensity?: number
  /** @default seed / 1 */
  sparkleSpeed?: number
  /** @default seed / 0.28 */
  barGap?: number
  /** @default seed / 0.18 */
  barEdge?: number
  /** @default seed / 0.16 */
  glowSize?: number
  /** @default seed / 1 */
  hoverStrength?: number
  /** @default seed / 0.3 */
  dimOpacity?: number
  /** @default true */
  crosshair?: boolean
  /** @docs number (bump it to re-run)
   * @default 0 */
  replayToken?: number
  /** @default null */
  markerIndex?: number | null
  /** @default false */
  hovered?: boolean
  /** @docs "off" | "low" | "high" | "aura" | object | number
   * @default seed / off */
  bloom?: BloomInput
  /** @default false */
  bloomOnHover?: boolean
  /** @docs string | { src: string; width?: number; height?: number }: a packaged plot URL
   * @default undefined */
  precompiled?: PrecompiledDither
  /** @default null */
  defaultSelectedDataKey?: string | null
  /** @default undefined */
  onHoverChange?: (index: number | null) => void
  /** @default undefined */
  onSelectionChange?: (key: string | null) => void
  /** @docs content */
  children?: Snippet
}

/** A cartesian chart's own props, and whatever else its root element takes
 * (a role, ARIA, key and focus listeners: a sparkline is a slider). */
export type CartesianChartProps = CartesianOwnProps & Omit<HTMLAttributes<HTMLDivElement>, keyof CartesianOwnProps>

type PolarOwnProps = {
  /** @default required */
  data: Row[]
  /** @default required */
  config: ChartConfig
  /** @default "" */
  dataKey?: string
  /** @default required */
  nameKey: string
  /** @docs number 0…0.85
   * @default seed / 0 */
  innerRadius?: number
  /** @default seed / 4 */
  rings?: number
  /** @default {} */
  margins?: Partial<Margins>
  /** @default undefined */
  class?: string
  /** @default true */
  animate?: boolean
  /** Master seed — derives duration, delay, easing, bloom and start angle
   * for every prop the consumer left unset.
   * @default undefined */
  seed?: number
  /** @docs number (ms)
   * @default seed / 900 */
  animationDuration?: number
  /** @docs number (ms)
   * @default seed / 0 */
  animationDelay?: number
  /** @docs name | bezier tuple | number
   * @default seed / ease-in-out */
  easing?: EasingInput
  /** @default true */
  hoverLift?: boolean
  /** @docs number (px)
   * @default 2 */
  cell?: number
  /** @default seed / 6 */
  popOut?: number
  /** @default seed / 1.4 */
  rimWidth?: number
  /** @default seed / 0.45 */
  falloff?: number
  /** @default seed / 1 */
  hoverStrength?: number
  /** @default seed / 0.3 */
  dimOpacity?: number
  /** @default seed / 0 */
  startAngle?: number
  /** @default 0 */
  replayToken?: number
  /** @docs "off" | "low" | "high" | "aura" | object | number
   * @default seed / off */
  bloom?: BloomInput
  /** @default false */
  bloomOnHover?: boolean
  /** @docs string | { src: string; width?: number; height?: number }: a packaged plot URL
   * @default undefined */
  precompiled?: PrecompiledDither
  /** @default null */
  defaultSelectedDataKey?: string | null
  /** @default undefined */
  onSelectionChange?: (key: string | null) => void
  /** @docs content */
  children?: Snippet
}

/** A polar chart's own props, and whatever else its root element takes. */
export type PolarChartProps = PolarOwnProps & Omit<HTMLAttributes<HTMLDivElement>, keyof PolarOwnProps>

/** A series of a cartesian chart: what `Area`, `Line` and `Bar` take. */
export type SeriesProps = {
  dataKey: string
  /** @docs name | TextureConfig | number (seed)
   * @default "gradient" */
  variant?: VariantInput
  /** @default "solid" */
  strokeVariant?: StrokeVariant
  /** @default false */
  isClickable?: boolean
  /** @docs number 0…1
   * @default 1 */
  opacity?: number
  /** @docs content */
  children?: Snippet
}

export type CartesianSeriesProps = SeriesProps & { part: string; kind: SeriesKind }

export type AreaProps = SeriesProps
export type LineProps = SeriesProps
export type BarProps = SeriesProps

export type PieProps = { variant?: VariantInput }

export type RadarProps = { dataKey: string; variant?: VariantInput }

export type RadarFrameProps = Record<never, never>

export type GridProps = {
  horizontal?: boolean
  vertical?: boolean
  strokeDasharray?: string
  tickCount?: number
}

export type XAxisProps = {
  dataKey?: string
  tickFormatter?: (value: unknown, index: number) => string
  tickMargin?: number
  maxTicks?: number
}

export type YAxisProps = {
  tickFormatter?: (value: number) => string
  tickCount?: number
  tickMargin?: number
}

export type DotProps = { variant?: DotVariant; r?: number }

export type ActiveDotProps = { variant?: DotVariant; r?: number }

export type LegendProps = {
  isClickable?: boolean
  align?: "left" | "center" | "right"
}

export type TooltipVariant = "default" | "frosted-glass"

export type TooltipProps = {
  labelKey?: string
  valueFormatter?: (value: number, name: string) => string
  variant?: TooltipVariant
}

export type SparklineProps = {
  /** Plain numeric series — the common sparkline case. */
  data: number[]
  /** @docs DitherColor */
  color: DitherColor
  /** @docs "gradient" | "dotted" | "hatched" | "solid" */
  variant?: VariantInput
  seed?: number
  markerIndex?: number | null
  /** Scrubbable: the pointer marks the nearest point with the chart's own
   * crosshair and `onHoverChange` reports its index (null on leave). The
   * chart is then a slider too: focus it and the arrow keys step through
   * the points (Home and End to the ends, Escape or leaving clears).
   * @docs boolean (scrub: the crosshair follows the pointer; a slider for the keyboard, arrows, Home, End, Escape) */
  interactive?: boolean
  /** The slider's name for assistive technology, when interactive.
   * @docs string (the slider's name, when interactive) */
  label?: string
  /** Brighten the fill while the pointer is over it. */
  hoverLift?: boolean
  /** The idle particle drift along the line; off, the chart holds still.
   * @docs boolean (the idle drift along the line) */
  sparkles?: boolean
  hovered?: boolean
  bloomOnHover?: boolean
  class?: string
  onHoverChange?: (index: number | null) => void
  /** @docs "off" | "low" | "high" | "aura" */
  bloom?: BloomInput
  animate?: boolean
}
