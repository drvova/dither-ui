// The surfaces family's props, and the types a reader imports beside the
// components (`tsc` sees no named export of a `.svelte` file).

import type { Snippet } from "svelte"
import type { AvatarPattern } from "@dither-ui/kit/engine/avatar-pattern.ts"
import type { EasingInput } from "@dither-ui/kit/engine/dither-paint.ts"
import type { CqBox, KeyEasing, Keyframe } from "@dither-ui/kit/engine/keyframes.ts"
import type { PixelBloomInput, PixelColor } from "@dither-ui/kit/engine/pixel.ts"
import type { DitherRenderMode, GradientDirection, PrecompiledDither } from "@dither-ui/kit/engine/precompile.ts"
import type { ScopeSignal } from "@dither-ui/kit/engine/scope.ts"
import type { WipeDirection } from "@dither-ui/kit/engine/wipe.ts"

export type { GradientDirection }

import type { AvatarMirror } from "@dither-ui/kit/engine/avatar.ts"

export type { AvatarMirror }

export type DitherAvatarProps = {
  name: string
  /** Colour override — palette name, hue number, or hex. Derived from the
   * name when omitted (or when the legacy `hue` prop is set). */
  color?: PixelColor
  /** @docs number (px) */
  size?: number
  /** @docs number 0…360
   * @default from name */
  hue?: number
  /** @docs "auto" | "on" | "off" */
  mirror?: AvatarMirror
  grid?: number // even cell count per side (4–16)
  /** Explicit cells (drawn or image-derived) — overrides the seeded pattern. */
  pattern?: AvatarPattern
  cellPx?: number // backing px per cell — dither resolution inside a cell
  density?: number // additive density bias (-0.5–0.5)
  offTier?: number // 0–1 alpha of unlit backing pixels
  seed?: number
  animate?: boolean
  /** @docs "off" | "low" | "high" | "aura"
   * @default "off" */
  bloom?: PixelBloomInput
  animationDuration?: number
  replayToken?: number
  class?: string
}

export type DitherGradientProps = {
  /** @default seed / blue */
  from?: PixelColor
  /** @default "transparent" */
  to?: PixelColor | "transparent"
  /** @default seed / up */
  direction?: GradientDirection
  /** @docs number (px)
   * @default seed / 3 */
  cell?: number
  /** @docs number 0…1
   * @default seed / 1 */
  opacity?: number
  /** @docs "off" | "low" | "high" | "aura" | object | number
   * @default seed / off */
  bloom?: PixelBloomInput
  /** @default undefined */
  seed?: number
  /** @default undefined */
  class?: string
  renderMode?: DitherRenderMode
  /** @docs string | { src: string; width?: number; height?: number }
   * @default undefined */
  precompiled?: PrecompiledDither
  /** @default 960 / 600 live, 320 / 200 static */
  maxCols?: number
  /** @default 960 / 600 live, 320 / 200 static */
  maxRows?: number
}

export type DitherSkeletonProps = { seed?: number; class?: string }

export type DitherSpinnerProps = {
  /** @docs number (px) */
  size?: number
  color?: PixelColor
  /** @docs number (samples a spinner form)
   * @default clean arc */
  seed?: number
  renderMode?: DitherRenderMode
  /** @docs string | { src: string; width?: number; height?: number }
   * @default undefined */
  precompiled?: PrecompiledDither
}

export type DitherProgressProps = {
  value?: number
  /** @default "blue" */
  color?: PixelColor
  seed?: number
  indeterminate?: boolean
  class?: string
  /** The bar's accessible name (these are passed on to the bar). */
  "aria-label"?: string
  "aria-labelledby"?: string
}

/** Reading progress — a dithered bar riding the viewport edge (or the top of
 * a positioned parent), fed by rAF-throttled scroll. It composes
 * DitherProgress: one progress painter, everywhere. */
export type ScrollProgressProps = {
  /** viewport pins to the window edge; parent tracks the nearest scrollable ancestor. */
  attach?: "viewport" | "parent"
  edge?: "top" | "bottom"
  color?: PixelColor
  class?: string
}

/** Gauge: an instrument dial reading a value, read-only (`role="meter"`).
 * A 240-degree band printed cell by cell through the threshold matrix,
 * filled to the needle, the zone past `warn` (a share of the scale; null
 * for none) in the warning ink; ticks and numerals on the scale, the
 * reading under the hub. The needle settles on the kit's spring when the
 * value changes; under reduced motion, or a director's clock, it stands on
 * the reading. Square, as wide as its box. */
export type DitherGaugeProps = {
  value: number
  min?: number
  max?: number
  /** Intervals between the major ticks.
   * @docs number (intervals between major ticks) */
  ticks?: number
  /** Where the warning zone starts, as a share of the scale; null: none.
   * @docs number | null (where the zone starts, 0..1) */
  warn?: number | null
  /** What it reads, under the reading (also its accessible name).
   * @docs string (under the reading, its accessible name)
   * @default undefined */
  label?: string
  decimals?: number
  color?: PixelColor
  /** @docs PixelColor (the zone and the hub) */
  warnColor?: PixelColor
  /** @default undefined */
  seed?: number
  class?: string
}

export type DitherMeterProps = {
  value: number
  min?: number
  max?: number
  low?: number
  high?: number
  class?: string
}

export type DitherScopeProps = {
  /** @docs "sine" | "square" | "triangle" | "saw" | number[] (samples, -1..1) */
  signal?: ScopeSignal
  /** Cycles of a named wave across the screen.
   * @docs number (of a named wave across the screen) */
  cycles?: number
  /** Cycles a second a named wave drifts; 0 holds it.
   * @docs number (cycles a second; 0 holds it) */
  speed?: number
  /** The trace's height, 1 filling the screen.
   * @docs number (1 fills the screen) */
  gain?: number
  /** The trail of earlier phases, 0 (none) to 1.
   * @docs number (0..1, the trail of earlier phases) */
  afterglow?: number
  /** What it traces (also its accessible name).
   * @docs string (in the corner, its accessible name)
   * @default undefined */
  label?: string
  color?: PixelColor
  /** @default undefined */
  seed?: number
  class?: string
}

export type SeparatorOrientation = "horizontal" | "vertical"

export type DitherSeparatorProps = {
  orientation?: SeparatorOrientation
  class?: string
}

export type Step = { label: string; hint?: string }

export type DitherStepperProps = {
  /** @docs { label; hint? }[] */
  steps: Step[]
  /** @docs number (active index) */
  current: number // index of the active step
  class?: string
}

export type TabsVariant = "underline" | "segmented" | "washed"
export type TabItem = {
  value: string
  label?: string
  badge?: string | number
  disabled?: boolean
}

/** What the panels share with their tabs: the selected value, the ids'
 * stem, and the panels that stand (a tab names a panel in `aria-controls`
 * only while it is there: tabs may switch content of their own). `hold`
 * returns what lets the panel go. */
export type TabsContext = { active: () => string; idBase: string; hold: (value: string) => () => void }

export type DitherTabsProps = {
  /** Plain strings or { value, label, badge, disabled } items.
   * @docs (string | { value, label?, badge?, disabled? })[] */
  tabs: (string | TabItem)[]
  modelValue: string
  /** underline: moving dither strip · segmented: boxed chips · washed: dither fill. */
  variant?: TabsVariant
  orientation?: "horizontal" | "vertical"
  /** @default "blue" */
  color?: PixelColor
  seed?: number
  class?: string
  onUpdateModelValue?: (value: string) => void
  /** Panels: put DitherTabPanel children here so they inherit the context.
   * @docs content */
  children?: Snippet
}

export type DitherTabPanelProps = {
  /** @docs string (nests inside DitherTabs) */
  value: string
  class?: string
  /** @docs content */
  children?: Snippet
}

export type BracketMatch = { a: string; b: string; winner?: "a" | "b" }

/** Knockout bracket — columns of matches with connector rails between
 * rounds. Winners carry the accent; when interactive, clicking a side
 * reports the pick and the consumer advances the data. */
export type DitherBracketProps = {
  /** rounds[r] is the list of matches in round r, left to right.
   * @docs { a, b, winner? }[][]: columns left to right
   * @default required */
  rounds: BracketMatch[][]
  /** @docs PixelColor: winner accent */
  color?: PixelColor
  /** Enables picking winners by click.
   * @docs boolean: click a side to pick */
  interactive?: boolean
  class?: string
  /** @docs (round, match, side): consumer advances the data */
  onPick?: (round: number, match: number, side: "a" | "b") => void
}

export type TimelineItem = {
  title: string
  time?: string
  body?: string
  color?: PixelColor
}

export type DitherTimelineProps = {
  /** @docs { title; time?; body?; color? }[] */
  items: TimelineItem[]
  /** @docs number (px) */
  dotSize?: number
  class?: string
}

export type ScheduleEvent = { start: number; end: number; label: string; color?: PixelColor }

/** Day timeline — an hour rail with events placed proportionally, and an
 * optional now line. Hours are fractional (9.5 is half past nine). */
export type DitherScheduleProps = {
  /** @docs { start, end, label, color? }[]: fractional hours
   * @default required */
  events: ScheduleEvent[]
  /** Day window, fractional hours.
   * @docs number: day window */
  from?: number
  /** @docs number: day window */
  to?: number
  /** Draw the now line at this hour; omit to hide.
   * @docs number: draws the now line; omit to hide
   * @default undefined */
  now?: number
  class?: string
}

import type { ConsoleLevel, ConsoleLine } from "@dither-ui/kit/engine/console.ts"

export type { ConsoleLevel, ConsoleLine }

/** Monospace log surface — level-tinted lines, an optional blinking caret,
 * and follow mode that keeps the newest line in view. */
export type DitherConsoleProps = {
  /** @docs (string | { text, level?, at? })[] (level: info | success | warn | error)
   * @default [] */
  lines?: (string | ConsoleLine)[]
  /** @docs string (header caption) */
  title?: string
  /** Pin the view to the newest line as output arrives.
   * @docs boolean (pin the view to the newest line) */
  follow?: boolean
  /** Blinking block caret after the last line (still under reduced motion).
   * @docs boolean (blinking block caret, still under reduced motion) */
  caret?: boolean
  class?: string
  /** Controls at the end of the title bar.
   * @docs Snippet (right side of the header) */
  actions?: Snippet
}

export type DitherCanvasProps = {
  pattern?: "dots" | "grid" | "plain"
  /** Pattern pitch in CSS pixels.
   * @docs number (pattern pitch in px) */
  cell?: number
  class?: string
  /** @docs content */
  children?: Snippet
}

/** What layers read from their stage: the moment, the measured box, and
 * whether motion is reduced (every layer then sits at its settled end). */
export type StageContext = { time: () => number; box: () => CqBox; reduced: () => boolean }

/** What a snippet child receives: each member read where it is used, so it
 * follows the stage. */
export type StageSlot = { readonly time: number; readonly width: number; readonly height: number }

export type DitherStageProps = {
  /** Seconds of one cycle of the stage's clock (it loops); unset, time runs on.
   * @docs number (s): the stage clock loops over it; unset, time runs on */
  duration?: number
  /** Clock multiplier.
   * @docs number: clock multiplier */
  speed?: number
  paused?: boolean
  /** Stop-motion cadence in fps (0 = smooth) — see timing.ts.
   * @docs number (fps, 0 = smooth) */
  frameRate?: number
  /** Change to restart from 0.
   * @docs unknown: change to restart from 0 */
  restartKey?: unknown
  /** @docs element tag */
  as?: string
  /** @docs passthrough class. Give the stage a height: it is a size query container */
  class?: string
  /** @docs snippet of { time, width, height }: the moment and the measured content box */
  children?: Snippet<[StageSlot]>
}

/** What the slot receives: every property resolved to px / degrees, then the moment's shape. */
export type LayerSlot = {
  [resolved: string]: number
  progress: number
  cycle: number
  time: number
  width: number
  height: number
}

export type DitherLayerProps = {
  /** The track: { at?, easing?, x, y, rotate, scale, scaleX, scaleY, skewX, skewY, opacity, ...custom } per key.
   * @docs Keyframe[]: { at? (s or '50%'), easing?, x, y (lengths: px, %, cqw, cqh, cqi, cqb, cqmin, cqmax, vw…,
   *   calc()), rotate, skewX, skewY (angles), scale, scaleX, scaleY, opacity, ...custom numbers or lengths }
   * @default [] */
  keyframes?: Keyframe[]
  /** Seconds of one cycle; unset, the last key's `at` in seconds, else 1.
   * @docs number (s): unset, the last key's at in seconds, else 1 */
  duration?: number
  /** @docs number (s) */
  delay?: number
  /** Cycles: a count, or true forever.
   * @docs number | true */
  loop?: number | boolean
  yoyo?: boolean
  /** @docs 'linear' | 'ease-out' | 'ease-in-out' | bezier points | seed | Easing: between keys; a key's own easing wins
   *   for the segment it starts
   * @default linear */
  easing?: KeyEasing
  /** transform-origin — container units welcome.
   * @docs string: transform-origin, container units welcome */
  origin?: string
  /** @docs element tag */
  as?: string
  /** @docs class (the layer is absolute, inset 0) */
  class?: string
  /** A snippet child receives the slot: each member read where it is used,
   * so it follows the stage.
   * @docs snippet of every property resolved to px / degrees against the stage box, plus progress, cycle, time,
   *   width, height (the state is data-layer) */
  children?: Snippet<[LayerSlot]>
}

export type DitherRevealProps = {
  /** Manual progress 0-1 (a timeline's); unset, the reveal plays `duration` seconds on the kit clock.
   * @docs number 0–1 (manual; unset plays on the clock) */
  progress?: number
  /** @docs number (s) */
  duration?: number
  /** @docs number (s) */
  delay?: number
  /** Where the front travels; "none" dissolves in place.
   * @docs 'none' | 'right' | 'left' | 'down' | 'up' | 'iris'
   * @default 'none' (dissolve) */
  direction?: WipeDirection
  /** Cell size in CSS px.
   * @docs number (px) */
  cell?: number
  /** Directional wipes: the dithered band's width in cells.
   * @docs number (cells; directional wipes) */
  band?: number
  /** A seeded 4x4 matrix instead of the 8x8 Bayer.
   * @docs number (a seeded 4×4 matrix)
   * @default none (Bayer 8×8) */
  seed?: number
  /** Hide instead of reveal as progress grows.
   * @docs boolean (hide instead) */
  reverse?: boolean
  /** @default 'ease-in-out' */
  easing?: EasingInput
  /** Change to play again.
   * @docs unknown (change to replay) */
  restartKey?: unknown
  class?: string
  /** @docs content */
  children?: Snippet
  /** Passed on to the wrapper: a page relies on it. */
  "aria-hidden"?: boolean | "true" | "false"
  "data-phase"?: string
}

export type DitherInfiniteCanvasProps = {
  /** Zoom (with `onUpdateZoom`, a model).
   * @docs number (with onUpdateZoom) */
  zoom?: number
  onUpdateZoom?: (zoom: number) => void
  /** @docs number (clamp range) */
  minZoom?: number
  /** @docs number (clamp range) */
  maxZoom?: number
  pattern?: "dots" | "grid" | "plain"
  /** Pattern pitch at zoom 1, CSS px.
   * @docs number (pattern pitch at zoom 1, px) */
  cell?: number
  /** @docs string (aria-label for the surface) */
  label?: string
  class?: string
  /** @docs content */
  children?: Snippet
}
