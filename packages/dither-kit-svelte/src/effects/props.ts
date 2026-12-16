// The effects' props: what a reader imports beside the components (`tsc`
// sees no named export of a `.svelte` file).

import type { Snippet } from "svelte"
import type { HTMLButtonAttributes } from "svelte/elements"
import type { PixelColor } from "@dither-ui/kit/engine/pixel.ts"
import type { StaggerFrom } from "@dither-ui/kit/engine/sequence.ts"
import type { Easing } from "@dither-ui/kit/engine/timing.ts"

export type AntigravityProps = {
  /** @docs string (hex) */
  color?: string
  count?: number
  speed?: number
  class?: string
  /** @docs content */
  children?: Snippet
}

export type BlobCursorProps = {
  /** @docs string (hex) */
  color?: string
  /** @docs number (px) */
  size?: number
  /** @docs number (0-1) */
  lag?: number
  class?: string
  /** @docs content */
  children?: Snippet
}

export type ClickSparkProps = {
  /** @docs string (hex) */
  color?: string
  count?: number
  /** @docs number (px) */
  size?: number
  /** @docs number (ms) */
  duration?: number
  class?: string
  /** @docs content */
  children?: Snippet
}

export type GhostCursorProps = {
  /** @docs string (hex) */
  color?: string
  count?: number
  /** @docs number (px) */
  size?: number
  class?: string
  /** @docs content */
  children?: Snippet
}

export type GlareHoverProps = {
  class?: string
  /** @docs content */
  children?: Snippet
}

export type ImageTrailProps = {
  /** @docs string[] (hex)
   * @default ['#5227FF', '#7CFF67', ...] */
  colors?: string[]
  /** @docs number (px) */
  size?: number
  /** @docs number (ms) */
  duration?: number
  class?: string
  /** @docs content */
  children?: Snippet
}

export type PixelTrailProps = {
  /** @docs string (hex) */
  color?: string
  /** @docs number (px) */
  gap?: number
  class?: string
  /** @docs content */
  children?: Snippet
}

export type PixelTransitionProps = {
  rows?: number
  cols?: number
  /** @docs string (hex) */
  color?: string
  class?: string
  /** @docs content */
  children?: Snippet
}

export type SplashCursorProps = {
  /** @docs string (hex) */
  color?: string
  /** @docs number (px) */
  maxRadius?: number
  /** @docs number (ms) */
  duration?: number
  class?: string
  /** @docs content */
  children?: Snippet
}

export type TargetCursorProps = {
  /** @docs string (hex) */
  color?: string
  /** @docs number (px) */
  size?: number
  class?: string
  /** @docs content */
  children?: Snippet
}

export type MagnetProps = {
  /** @docs number (0-1) */
  strength?: number
  /** @docs number (px) */
  radius?: number
  class?: string
  /** @docs content */
  children?: Snippet
}

export type MagnetLinesProps = {
  /** @docs string (hex) */
  color?: string
  /** @docs number (px) */
  gap?: number
  /** @docs number (px) */
  lineLength?: number
  class?: string
  /** @docs content */
  children?: Snippet
}

export type StarBorderProps = {
  /** @docs string (hex) */
  color?: string
  /** @docs number (s) */
  speed?: number
  /** @docs number (px) */
  thickness?: number
  class?: string
  /** @docs content */
  children?: Snippet
}

export type ElectricBorderProps = {
  /** @docs string (hex) */
  color?: string
  speed?: number
  /** @docs number (px) */
  thickness?: number
  class?: string
  /** @docs content */
  children?: Snippet
}

export type MagicRingsProps = {
  /** @docs string (hex) */
  color?: string
  count?: number
  /** @docs number (s) */
  duration?: number
  class?: string
  /** @docs content */
  children?: Snippet
}

export type OrbitImagesProps = {
  /** @default ['A', 'B', 'C', 'D', 'E'] */
  items?: string[]
  /** @docs number (px) */
  radius?: number
  /** @docs number (s) */
  duration?: number
  /** @docs number (px) */
  size?: number
  class?: string
  /** @docs content */
  children?: Snippet
}

export type StickerPeelProps = {
  class?: string
  /** @docs content */
  children?: Snippet
}

export type GradualBlurProps = {
  position?: "bottom" | "top"
  /** @docs number (px) */
  height?: number
  /** @docs number (px) */
  strength?: number
  class?: string
  /** @docs content */
  children?: Snippet
}

export type DockItem = { value: string; label: string; color?: PixelColor }

export type DockProps = {
  /** @docs { value, label, color? }[]
   * @default required */
  items: DockItem[]
  /** Peak scale over the pointer.
   * @docs number: peak scale over the pointer */
  magnify?: number
  /** Falloff radius in px.
   * @docs number (px): gaussian falloff radius */
  range?: number
  class?: string
  /** @docs (value) */
  onSelect?: (value: string) => void
}

export type GooeyItem = { value: string; label: string; color?: PixelColor }

export type GooeyMenuProps = {
  /** @docs { value, label, color? }[]
   * @default required */
  items: GooeyItem[]
  /** Expanded state (with `onUpdateModelValue`, a model).
   * @docs boolean (with onUpdateModelValue): expanded */
  modelValue?: boolean
  onUpdateModelValue?: (open: boolean) => void
  direction?: "up" | "down" | "left" | "right"
  /** Gap between item centers, px.
   * @docs number (px): gap between item centers */
  spacing?: number
  /** @docs (value), also collapses */
  onSelect?: (value: string) => void
  label?: string
  class?: string
}

export type CardStackProps<T> = {
  /** @docs T[]: cycled forever
   * @default required */
  items: T[]
  /** Visible under-cards.
   * @docs number: visible under-cards */
  depth?: number
  class?: string
  /** One card: the item, its index, and whether it is the top one.
   * @docs ({ item, index, top }) => snippet
   * @default card face fallback */
  children?: Snippet<[{ readonly item: T; index: number; readonly top: boolean }]>
  /** @docs (index) after a card flies out */
  onAdvance?: (index: number) => void
}

export type BouncyItem = {
  value: string
  label: string
  hint?: string
  /** Text glyph for the leading icon box; omit for a dithered color dot. */
  icon?: string
  color?: PixelColor
  content?: string
}

export type BouncyAccordionProps = {
  /** @docs { value, label, hint?, icon?, color?, content? }[]
   * @default required */
  items: BouncyItem[]
  /** @docs string (with onUpdateModelValue): open item, "" closes all */
  modelValue?: string
  /** @docs PixelColor: icon fallback tint */
  color?: PixelColor
  class?: string
  onUpdateModelValue?: (value: string) => void
  /** A panel's content by its item's `value` (a slot per item);
   * an item without one shows its `content`.
   * @docs Record<value, snippet>: rich panel content (else item.content) */
  slots?: Record<string, Snippet>
}

/** An accent tile that expands into a dotted-arrow trail on hover or focus —
 * the trail is stamped by a repeating radial gradient in the accent hue and
 * the head tile nudges forward. Reduced motion reveals the trail instantly. */
type ExpandingArrowOwn = {
  /** @docs PixelColor: tile and trail accent */
  color?: PixelColor
  disabled?: boolean
  class?: string
  /** @docs label content
   * @default "Explore the kit" */
  children?: Snippet
}

/** Everything a `<button>` takes (listeners, ARIA) reaches the button. */
export type ExpandingArrowProps = ExpandingArrowOwn & Omit<HTMLButtonAttributes, keyof ExpandingArrowOwn>

export type ExpandTab = { value: string; label: string; color?: PixelColor }

/** Icon bar where only the active tab unfolds its label — the rest stay
 * square glyphs. The label slides through a 0fr -> 1fr column, the house
 * grid trick, stilled under reduced motion. */
export type ExpandTabsProps = {
  /** @docs { value, label, color? }[]
   * @default required */
  tabs: ExpandTab[]
  /** @docs string (with onUpdateModelValue)
   * @default required */
  modelValue: string
  /** @docs PixelColor: active glyph fallback */
  color?: PixelColor
  class?: string
  onUpdateModelValue?: (value: string) => void
}

type SnapButtonOwn = {
  /** Displacement that arms the snap, px.
   * @docs number (px): displacement that arms the snap */
  threshold?: number
  axis?: "x" | "y" | "both"
  /** @docs PixelColor: armed accent */
  color?: PixelColor
  disabled?: boolean
  class?: string
  /** @docs () on an armed release, or Enter/Space */
  onSnap?: () => void
  /** @docs label content
   * @default "Pull to confirm" */
  children?: Snippet
}
/** The listeners the pull itself holds. */
type SnapHeld = "onpointerdown" | "onpointermove" | "onpointerup" | "onpointercancel" | "onkeydown" | "type" | "style"

/** Everything else a `<button>` takes (listeners, ARIA) reaches the button. */
export type SnapButtonProps = SnapButtonOwn & Omit<HTMLButtonAttributes, keyof SnapButtonOwn | SnapHeld>

/** Hold-to-complete — press and hold while a liquid fill with a dotted crest
 * rises (or slides) toward full; release early and it drains back. Works with
 * pointer or a held Enter/Space; completion fires exactly once per fill. The
 * fill is a CSS transition over `duration` (`HoldAction.css`): its end is
 * the completion, so the hold is timed by what the reader sees. */
type HoldActionOwn = {
  /** Hold time to complete, ms.
   * @docs number (ms): hold time to complete */
  duration?: number
  /** @docs "vertical" | "horizontal": fill axis */
  direction?: "vertical" | "horizontal"
  /** @docs PixelColor: fill and crest accent */
  color?: PixelColor
  disabled?: boolean
  class?: string
  /** @docs () when the fill reaches full, once per hold */
  onComplete?: () => void
  children?: Snippet
}

/** Everything a `<button>` takes (listeners, ARIA) reaches the button. */
export type HoldActionProps = HoldActionOwn & Omit<HTMLButtonAttributes, keyof HoldActionOwn>

export type SlideActionProps = {
  /** @docs string: track text and thumb aria-label */
  label?: string
  /** @docs PixelColor: thumb accent */
  color?: PixelColor
  disabled?: boolean
  class?: string
  /** @docs () when the thumb reaches the end, or Enter/Space */
  onConfirm?: () => void
}

export type SequenceProps = {
  /** Seconds between neighbouring children's starts.
   * @docs number: seconds between neighbouring children */
  stagger?: number
  /** Which end of the group starts first.
   * @docs "start" | "center" | "end" | "edges" | literal index */
  from?: StaggerFrom
  /** One child's cycle, seconds.
   * @docs number (s per cycle) */
  duration?: number
  /** Progress easing per cycle: a CSS timing function, or one of timing.ts
   * (`linear`, `steps(4)` quantizes) — another function plays linear.
   * @docs CSS timing function | linear / steps(n) from timing.ts
   * @default linear */
  easing?: Easing | string
  /** Whole cycles per child. */
  loop?: number
  /** Odd cycles play in reverse (an even loop settles back at 0). */
  yoyo?: boolean
  /** Seconds before the timeline starts (children sit at 0 until then).
   * @docs seconds before the timeline */
  delay?: number
  paused?: boolean
  /** Replay whenever the group scrolls back into view. */
  restartOnView?: boolean
  /** Stop-motion cadence in fps (0 = smooth) — the kit-wide knob: a cycle
   * steps at it, in place of the easing.
   * @docs fps cadence (steps a cycle, in place of easing) */
  frameRate?: number
  /** Bump to rebuild (children changed) and replay from the start.
   * @docs string | number (bump rebuilds and replays) */
  restartKey?: string | number
  onComplete?: () => void
  as?: string
  class?: string
  /** @docs content */
  children?: Snippet
}

export type WheelOption = string | { value: string; label: string }

export type WheelPickerProps = {
  /** @docs (string | { value, label })[] */
  options: WheelOption[]
  /** @docs string (with onUpdateModelValue) */
  modelValue?: string
  /** Visible rows (odd).
   * @docs number: visible rows (odd) */
  rows?: number
  /** Accessible name for the wheel.
   * @docs string: accessible name */
  label?: string
  /** @docs PixelColor: selected notch tint */
  color?: PixelColor
  class?: string
  onUpdateModelValue?: (value: string) => void
}
