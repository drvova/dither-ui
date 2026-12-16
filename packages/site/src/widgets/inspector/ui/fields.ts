// The rows and keys every inspector panel is built of: the row, the field and
// the keys' looks, and a widget colour as the colour field takes it. The named
// text field and the named slider are `Text.svelte` and `Range.svelte`.
import { colorToHex } from "@dither-ui/kit/engine"

export const ROW = "flex items-center gap-2 text-[11px] text-muted-foreground"
export const FIELD =
  "w-full rounded-md border border-edge bg-background/60 px-2 py-1 text-xs text-foreground outline-none focus:border-ring"
export const KEY =
  "rounded border border-border min-h-6 px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
export const DELETE_KEY =
  "ml-auto rounded border border-border min-h-6 px-2 py-0.5 text-[11px] text-destructive transition-colors hover:bg-red-500/10"
export const REPLAY_KEY =
  "flex items-center gap-1 rounded border border-border min-h-6 px-1.5 py-0.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground"

/** PixelColor may be a legacy hue number: coerced for the ColorField. */
export const asFieldColor = (c: unknown) =>
  (typeof c === "number" ? colorToHex(c) : c) as Parameters<typeof colorToHex>[0] & string
