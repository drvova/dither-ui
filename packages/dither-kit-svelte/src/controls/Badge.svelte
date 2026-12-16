<!-- A small label on the kit's dithered fill: the fill's tone and its
  label's ink together at AA, printed by tone classes on the server. -->
<script lang="ts">
  import { kitFromSeed } from "@dither-ui/kit/engine/dither-paint.ts"
  import { labelFill, labelPaint } from "@dither-ui/kit/engine/label-fill.ts"
  import { fillOf, type PixelColor } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import LabelFill from "../runtime/LabelFill.svelte"
  import { useLabelMatrix } from "../runtime/screen.svelte"
  import type { BadgeVariant, DitherBadgeProps } from "./props"

  /** The badge's height: its 16px line and 2px above and below it. */
  const HEIGHT = 20

  let { color: colorProp, variant: variantProp, seed, class: className, children }: DitherBadgeProps = $props()

  const s = $derived(seed !== undefined ? kitFromSeed(seed) : null)
  const matrix = useLabelMatrix(() => seed)
  const color = $derived<PixelColor>(colorProp ?? s?.hue ?? "blue")
  const variant = $derived<BadgeVariant>(variantProp ?? s?.variant ?? "gradient")
  // The fill's tone and its label's ink, together at AA (a bright fill
  // takes black ink: the theme's would sink under AA), printed by tone
  // classes on the server.
  const label = $derived(labelFill(fillOf(color), variant, "straight", matrix()))
  const paint = (rows: number) => [labelPaint(fillOf(color), variant, "straight", matrix(), rows)]
</script>

<span
  class={cn(
    "relative isolate inline-flex items-center overflow-hidden rounded px-2 py-0.5 font-mono text-[10px] text-foreground",
    label.darkInk && "text-black",
    className,
  )}
>
  <LabelFill {paint} height={HEIGHT} /><span class="leading-4">{@render children?.()}</span>
</span>
