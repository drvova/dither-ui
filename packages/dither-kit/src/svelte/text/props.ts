// The text family's props: what a reader imports beside the components
// (`tsc` sees no named export of a `.svelte` file).

import type { Snippet } from "svelte"
import type { HTMLAttributes, HTMLLabelAttributes } from "svelte/elements"

export type AnimatedContentProps = {
  /** px (number) or any CSS length — `"4cqw"` measures the nearest query
   * container, making the reveal container-relative.
   * @docs number (px) | CSS length: "4cqw" rides the nearest query container */
  distance?: number | string
  direction?: "vertical" | "horizontal"
  reverse?: boolean
  /** @docs number (ms) */
  duration?: number
  /** @docs number (ms) */
  delay?: number
  class?: string
  /** @docs content */
  children?: Snippet
}

export type AsciiTextProps = {
  text?: string
  cols?: number
  class?: string
}

export type BlurTextProps = {
  text?: string
  by?: "words" | "chars"
  /** @docs number (ms) */
  stagger?: number
  /** @docs number (ms) */
  duration?: number
  class?: string
}

export type CaptionProps = {
  /** @default "muted" */
  tone?: "muted" | "faint"
  class?: string
  /** @docs content */
  children?: Snippet
}

export type CircularTextProps = {
  /** @default "DITHER · UI · TOOLKIT ·" */
  text?: string
  /** @docs number (s) */
  duration?: number
  /** @docs number (px) */
  size?: number
  class?: string
}

export type CodeProps = { class?: string; children?: Snippet }

export type CountUpProps = {
  /** @default required */
  to: number
  from?: number
  /** @docs number (ms) */
  duration?: number
  decimals?: number
  /** @default undefined */
  class?: string
}

export type CurrencyTextProps = {
  /** @default required */
  value: number
  /** @docs string (ISO 4217) */
  currency?: string
  locale?: string
  decimals?: number
  class?: string
}

export type CurvedLoopProps = {
  /** @default "DITHER UI · CANVAS + BAYER ·" */
  text?: string
  /** @docs number (units/s) */
  speed?: number
  class?: string
}

export type DateTimeTextProps = {
  date?: Date | string | number
  locale?: string
  /** @default medium date + short time */
  options?: Intl.DateTimeFormatOptions
  class?: string
}

export type DecryptedTextProps = {
  text?: string
  speed?: number
  trigger?: "view" | "hover"
  /** The glyphs a letter runs through before it settles.
   * @docs string: the glyphs a letter runs through */
  chars?: string
  class?: string
}

export type DurationTextProps = { ms?: number; class?: string }

export type EmojiProps = {
  /** @docs string (unicode) */
  char?: string
  /** @docs string (aria) */
  label?: string
  class?: string
}

export type FadeContentProps = {
  /** @docs number (ms) */
  duration?: number
  /** @docs number (ms) */
  delay?: number
  blur?: boolean
  class?: string
  /** @docs content */
  children?: Snippet
}

export type FallingTextProps = {
  text?: string
  /** @docs number (ms) */
  stagger?: number
  /** @docs number (ms) */
  duration?: number
  /** @default 0 */
  replayToken?: number
  class?: string
}

/** Bytes → human units. 1024-based (the convention disk tools actually use),
 * sub-KB sizes stay whole numbers, sign preserved. */
export type FileSizeTextProps = {
  bytes?: number
  /** @docs number (≥ 1KB) */
  decimals?: number
  locale?: string
  class?: string
}

export type FuzzyTextProps = {
  text?: string
  intensity?: number
  class?: string
}

export type GlitchTextProps = {
  text?: string
  speed?: number
  /** @default undefined */
  class?: string
}

export type GradientTextProps = {
  /** @docs string[] (hex)
   * @default ['#358ff3', '#7CFF67', '#358ff3'] */
  colors?: string[]
  speed?: number
  /** @default undefined */
  class?: string
  /** @docs text */
  children?: Snippet
}

/** Inline highlight: the `<mark>` element with a neutral token wash (the
 * colored variants ride in `class`). Neutral because house color comes from
 * palette seeds, not hardcoded accents. */
export type HighlightProps = { class?: string; children?: Snippet }

type LabelOwn = { required?: boolean; class?: string; children?: Snippet }

/** Everything a `<label>` takes (`for` first of all) reaches the label. */
export type LabelProps = LabelOwn & Omit<HTMLLabelAttributes, keyof LabelOwn>

type LineClampOwn = { lines?: 1 | 2 | 3 | 4 | 5 | 6; as?: string; class?: string; children?: Snippet }

export type LineClampProps = LineClampOwn & Omit<HTMLAttributes<HTMLElement>, keyof LineClampOwn>

export type LogoLoopProps = {
  /** @default ['DITHER', 'BAYER', ...] */
  items?: string[]
  /** @docs number (s) */
  speed?: number
  /** @docs number (px) */
  gap?: number
  class?: string
}

/** Center-ellipsis for identifiers: paths, keys, hashes — keeps both ends
 * where recognition happens. `head`/`tail` are character counts; the full
 * string lands in `title`. Pure text, so it never fights `truncate`. */
export type MiddleEllipsisProps = {
  /** @default "…" */
  text?: string
  /** @docs number (chars) */
  head?: number
  /** @docs number (chars) */
  tail?: number
  title?: boolean
  class?: string
}

/** Odometer for live values — each digit rides a 0-9 column that rolls to the
 * new figure whenever `value` changes. Separators stay put. Reduced motion
 * snaps columns without the roll. */
export type NumberFlowProps = {
  /** @default required */
  value: number
  decimals?: number
  /** Roll time per change, ms; unset, the pill role's (a readout changing
   * its figures rolls on `--ease-pill` over `--duration-pill`).
   * @docs number (ms): roll time per change
   * @default the pill's 300ms */
  duration?: number
  /** @default undefined */
  class?: string
}

export type NumberTextProps = {
  /** @default required */
  value: number
  /** @docs number (min = max)
   * @default natural */
  decimals?: number
  locale?: string
  grouping?: boolean
  class?: string
}

/** The tiny uppercase eyebrow above section titles — 10px, open tracking,
 * muted; the editorial "OVERLINE" register. `faint` shares the muted ink:
 * no text in the kit drops under AA (4.5:1). */
export type OverlineProps = {
  /** @default "muted" */
  tone?: "muted" | "faint"
  class?: string
  /** @docs content */
  children?: Snippet
}

export type PercentTextProps = {
  /** @docs number (fraction)
   * @default required */
  value: number
  decimals?: number
  locale?: string
  class?: string
}

type PluralSlot = Snippet<[{ count: number }]>

/** Intl.PluralRules as a slot switch: the category (one/few/many/other…)
 * picks the slot, the default slot is the fallback, and every slot receives
 * `count` so the sentence can place it. Languages with richer plural
 * categories just get more named slots — no conditionals in the caller. */
export type PluralTextProps = {
  count?: number
  /** @docs string (BCP 47) */
  locale?: string
  class?: string
  /** @docs ({ count }) => snippet, named by category: one, few, many… + children
   * @default children */
  zero?: PluralSlot
  /** @docs ({ count }) => snippet, named by category: one, few, many… + children
   * @default children */
  one?: PluralSlot
  /** @docs ({ count }) => snippet, named by category: one, few, many… + children
   * @default children */
  two?: PluralSlot
  /** @docs ({ count }) => snippet, named by category: one, few, many… + children
   * @default children */
  few?: PluralSlot
  /** @docs ({ count }) => snippet, named by category: one, few, many… + children
   * @default children */
  many?: PluralSlot
  /** @docs ({ count }) => snippet, named by category: one, few, many… + children
   * @default children */
  other?: PluralSlot
  /** @docs ({ count }) => snippet, named by category: one, few, many… + children
   * @default children */
  children?: PluralSlot
}

export type RelativeTimeProps = {
  /** @default required */
  date: Date | string | number
  locale?: string
  /** @docs boolean (re-tick) */
  auto?: boolean
  /** @docs number (frozen clock)
   * @default Date.now() */
  now?: number
  /** @docs number (ms)
   * @default 30000 */
  updateInterval?: number
  class?: string
}

export type RotatingTextProps = {
  /** @default ['Svelte', 'canvas', 'dither'] */
  texts?: string[]
  /** @docs number (ms) */
  interval?: number
  /** @default undefined */
  class?: string
}

export type ScrambleTextProps = {
  text?: string
  speed?: number
  class?: string
}

export type ScrollFloatProps = {
  /** @default required */
  text?: string
  amount?: number
  class?: string
}

export type ScrollRevealProps = {
  /** @default required */
  text?: string
  /** @default undefined */
  class?: string
}

export type ScrollVelocityProps = {
  /** @default "DITHER · UI · TOOLKIT ·" */
  text?: string
  /** @docs number (px/s) */
  baseSpeed?: number
  class?: string
}

export type SelectableTextProps = {
  as?: string
  class?: string
  /** @docs content */
  children?: Snippet
}

export type ShinyTextProps = {
  speed?: number
  disabled?: boolean
  /** @default undefined */
  class?: string
  /** @docs text */
  children?: Snippet
}

export type ShuffleProps = {
  text?: string
  /** @docs number (ms) */
  stagger?: number
  /** @docs number (ms) */
  duration?: number
  /** @default 0 */
  replayToken?: number
  class?: string
}

export type SplitTextProps = {
  text?: string
  /** @docs number (ms/char) */
  stagger?: number
  /** @docs number (ms) */
  duration?: number
  /** @default 0 */
  replayToken?: number
  /** @default undefined */
  class?: string
}

export type TextCursorProps = {
  text?: string
  /** @default undefined */
  class?: string
}

/** Text primitive on the site's native type scale. `as` picks the element
 * (p default; span/h3/li/… for context), `tone` maps to the shadcn token
 * utilities (`faint` shares the muted ink: no text drops under AA), `size` to the 11–15px scale the docs use — anything else
 * (leading, tracking, weight) rides along in `class`. */
type TextOwn = {
  /** @docs "p" | "span" | "h3" | "li" | … */
  as?: string
  tone?: "default" | "muted" | "faint"
  /** @docs "xs" | "sm" | "md" | "lg" (11–15px) */
  size?: "xs" | "sm" | "md" | "lg"
  class?: string
  children?: Snippet
}

/** Everything an element takes (an id, ARIA, listeners) reaches the element. */
export type TextProps = TextOwn & Omit<HTMLAttributes<HTMLElement>, keyof TextOwn>

export type TextPressureProps = {
  text?: string
  /** @docs number (px) */
  radius?: number
  strength?: number
  class?: string
}

export type TextTypeProps = {
  /** @default ['Type this out.', 'Then this.'] */
  texts?: string[]
  /** @docs number (ms) */
  typingSpeed?: number
  /** @docs number (ms) */
  deletingSpeed?: number
  /** @docs number (ms) */
  pause?: number
  loop?: boolean
  cursor?: boolean
  class?: string
}

export type TrueFocusProps = {
  text?: string
  /** @docs number (ms) */
  interval?: number
  /** @docs number (px) */
  blur?: number
  class?: string
}

export type TruncateProps = {
  as?: string
  title?: string
  class?: string
  /** @docs content */
  children?: Snippet
}

export type VariableProximityProps = {
  /** @default required */
  text?: string
  /** @docs number (px) */
  radius?: number
  class?: string
}
