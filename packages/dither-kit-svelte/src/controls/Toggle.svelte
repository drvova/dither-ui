<!-- A pressed-or-not key: `aria-pressed` on a `<button>`, the kit's
  gradient fill behind its label while it is on. -->
<script lang="ts">
  import { kitFromSeed } from "@dither-ui/kit/engine/dither-paint.ts"
  import { labelFill } from "@dither-ui/kit/engine/label-fill.ts"
  import { fillOf, type PixelColor } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import LabelFill from "../runtime/LabelFill.svelte"
  import { useLabelMatrix } from "../runtime/screen.svelte"
  import type { DitherToggleProps } from "./props"
  import { TOGGLE_HEIGHT, togglePaint } from "@dither-ui/kit/engine/control-paint.ts"

  let {
    modelValue,
    onUpdateModelValue,
    color: colorProp,
    seed,
    disabled = false,
    class: className,
    children,
    onclick,
    ...rest
  }: DitherToggleProps = $props()

  const s = $derived(seed !== undefined ? kitFromSeed(seed) : null)
  const color = $derived<PixelColor>(colorProp ?? s?.hue ?? "blue")
  const matrix = useLabelMatrix(() => seed)
  // A bright fill takes black ink: white on it would sink under AA.
  const darkInk = $derived(labelFill(fillOf(color), "gradient", "straight", matrix()).darkInk)
</script>

<button
  {...rest}
  type="button"
  aria-pressed={modelValue}
  {disabled}
  class={cn(
    "relative isolate overflow-hidden rounded-md border px-2.5 py-1.5 font-mono text-[12px] transition-colors focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40",
    modelValue
      ? darkInk
        ? "border-transparent text-black"
        : "border-transparent text-foreground"
      : "border-border text-muted-foreground hover:text-foreground",
    className,
  )}
  onclick={(e) => {
    // Its own listener, before any `onclick` handed in with the rest.
    onUpdateModelValue?.(!modelValue)
    onclick?.(e)
  }}
  >{#if modelValue}<LabelFill
      paint={togglePaint(fillOf(color), matrix())}
      height={TOGGLE_HEIGHT}
    />{/if}<span class="relative block leading-[18px]">{@render children?.()}</span></button
>
