// A notification stack's layout, shared by every layer: the collapsed
// silhouettes, the stack's height and each card's place, folded or laid
// out as a list. Framework-free.

/** A card's height and the gap between cards laid out, px. */
const CARD = 64
const GAP = 8

/** Collapsed silhouettes: one expansion mechanism, three summaries. */
const VARIANTS = {
  stack: { peek: 10, origin: "50% 0%", at: (i: number) => `translateY(${i * 10}px) scale(${1 - i * 0.04})` },
  fan: {
    peek: 7,
    origin: "50% 130%",
    at: (i: number) => `translateY(${i * 7}px) rotate(${(i % 2 ? -1 : 1) * i * 2.2}deg) scale(${1 - i * 0.03})`,
  },
  condensed: { peek: 4, origin: "50% 0%", at: (i: number) => `translateY(${i * 4}px) scale(${1 - i * 0.07})` },
} as const
export type NotificationStackVariant = keyof typeof VARIANTS

/** The stack's height for `n` cards shown, laid out or folded. */
export function stackHeight(n: number, expanded: boolean, variant: NotificationStackVariant): number {
  if (!n) return CARD
  return expanded ? n * (CARD + GAP) - GAP : CARD + (n - 1) * VARIANTS[variant].peek
}

/** Card `i` of `n`'s style: its place, its fold's origin and fade, its
 * layer, and its stagger (out from the top, back in from the bottom). */
export function stackCardStyle(
  i: number,
  n: number,
  expanded: boolean,
  variant: NotificationStackVariant,
): {
  transform: string
  "transform-origin": string
  opacity: string
  "z-index": string
  "transition-delay": string
} {
  return {
    transform: expanded ? `translateY(${i * (CARD + GAP)}px)` : VARIANTS[variant].at(i),
    "transform-origin": expanded ? "50% 0%" : VARIANTS[variant].origin,
    opacity: expanded ? "1" : String(Math.max(0.35, 1 - i * 0.25)),
    "z-index": String(n - i),
    "transition-delay": `${(expanded ? i : n - 1 - i) * 40}ms`,
  }
}
