<!-- A checkbox as a `<button role="checkbox">`: a pixel box, a 1px border
  when unchecked, a dithered fill with a near-white checkmark when checked,
  and its label beside it. -->
<script lang="ts" module>
  const CELL = 2
</script>

<script lang="ts">
  import { paintCheckbox } from "@dither-ui/kit/engine/control-paint.ts"
  import { onMount, untrack } from "svelte"
  import { kitFromSeed } from "@dither-ui/kit/engine/dither-paint.ts"
  import { fillOf, type PixelColor } from "@dither-ui/kit/engine/pixel.ts"
  import { CONTROL_BUTTON } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useDitherMatrix } from "../runtime/screen.svelte"
  import type { DitherCheckboxProps } from "./props"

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
  }: DitherCheckboxProps = $props()

  const s = $derived(seed !== undefined ? kitFromSeed(seed) : null)
  const color = $derived<PixelColor>(colorProp ?? s?.hue ?? "blue")
  const matrix = useDitherMatrix(() => seed)

  let box: HTMLSpanElement | undefined
  let canvas: HTMLCanvasElement | undefined

  function paint() {
    const ctx = canvas?.getContext("2d", { willReadFrequently: true })
    if (!box || !canvas || !ctx) return
    const n = Math.max(4, Math.round(box.getBoundingClientRect().width / CELL))
    canvas.width = n
    canvas.height = n
    paintCheckbox(ctx, n, fillOf(color), fillOf("grey"), modelValue, matrix())
  }

  onMount(() => {
    requestAnimationFrame(paint)
  })
  // Repaints on a new state, colour or matrix, after the first frame's.
  let mounted = false
  $effect(() => {
    void [modelValue, color, matrix()]
    if (!mounted) return void (mounted = true)
    untrack(paint)
  })
</script>

<button
  {...rest}
  type="button"
  role="checkbox"
  aria-checked={modelValue}
  {disabled}
  class={cn(CONTROL_BUTTON, "relative inline-flex min-h-10 items-center gap-2 text-left", className)}
  onclick={(e) => {
    // Its own listener, before any `onclick` handed in with the rest.
    onUpdateModelValue?.(!modelValue)
    onclick?.(e)
  }}
  ><span bind:this={box} class="relative size-4 shrink-0"
    ><canvas
      bind:this={canvas}
      aria-hidden="true"
      class="absolute inset-0 h-full w-full"
      style="image-rendering: pixelated"
    ></canvas></span
  ><span class="text-[13px] text-foreground">{@render children?.()}</span></button
>
