<!-- An on/off switch as a `<button role="switch">`: a dithered track in the
  accent when on, a near-invisible muted wash when off, and its knob. -->
<script lang="ts" module>
  const CELL = 2
</script>

<script lang="ts">
  import { paintSwitchTrack } from "@dither-ui/kit/engine/control-paint.ts"
  import { onMount, untrack } from "svelte"
  import { kitFromSeed } from "@dither-ui/kit/engine/dither-paint.ts"
  import { fillOf, pixelPrefersReducedMotion, type PixelColor } from "@dither-ui/kit/engine/pixel.ts"
  import { CONTROL_BUTTON } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useDitherMatrix } from "../runtime/screen.svelte"
  import type { DitherSwitchProps } from "./props"

  let {
    modelValue,
    label,
    color: colorProp,
    seed,
    disabled = false,
    class: className,
    onUpdateModelValue,
    onclick,
    ...rest
  }: DitherSwitchProps = $props()

  const s = $derived(seed !== undefined ? kitFromSeed(seed) : null)
  const color = $derived<PixelColor>(colorProp ?? s?.hue ?? "blue")
  const matrix = useDitherMatrix(() => seed)

  let trackRef: HTMLSpanElement | undefined
  let canvasRef: HTMLCanvasElement | undefined
  let reduce = $state(false)

  function paint() {
    const track = trackRef
    const canvas = canvasRef
    const ctx = canvas?.getContext("2d", { willReadFrequently: true })
    if (!track || !canvas || !ctx) return
    const box = track.getBoundingClientRect()
    const cols = Math.max(4, Math.round(box.width / CELL))
    const rows = Math.max(4, Math.round(box.height / CELL))
    canvas.width = cols
    canvas.height = rows
    paintSwitchTrack(ctx, cols, rows, fillOf(color), fillOf("grey"), modelValue, matrix())
  }

  onMount(() => {
    reduce = pixelPrefersReducedMotion()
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
  role="switch"
  aria-label={label}
  aria-checked={modelValue}
  {disabled}
  class={cn(CONTROL_BUTTON, "relative inline-flex size-10 shrink-0 items-center justify-center rounded-md", className)}
  onclick={(e) => {
    onUpdateModelValue?.(!modelValue)
    onclick?.(e)
  }}
>
  <span bind:this={trackRef} class="relative inline-flex h-5 w-9 items-center overflow-hidden rounded-[3px]"
    ><canvas
      bind:this={canvasRef}
      aria-hidden="true"
      class="absolute inset-0 h-full w-full"
      style="image-rendering: pixelated"
    ></canvas><span
      class={[
        "relative size-3.5 rounded-[2px] bg-foreground",
        modelValue ? "translate-x-[19px]" : "translate-x-[3px]",
        reduce ? "" : "transition-transform duration-150",
      ]
        .filter(Boolean)
        .join(" ")}
    ></span>
  </span>
</button>
