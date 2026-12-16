<!-- A scalar reading in a known range (`role="meter"`): a dithered track
  filled to the value, inked by its zone (low, middle, high). -->
<script lang="ts" module>
  const CELL = 2
</script>

<script lang="ts">
  import type { DitherColor } from "@dither-ui/kit/engine/palette.ts"
  import { clamp01, fillOf } from "@dither-ui/kit/engine/pixel.ts"
  import { paintMeter } from "@dither-ui/kit/engine/surface-paint.ts"
  import { onMount } from "svelte"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { onChange } from "../runtime/surface.svelte"
  import type { DitherMeterProps } from "./props"

  let { value, min = 0, max = 100, low = 0.5, high = 0.8, class: className }: DitherMeterProps = $props()

  const ratio = $derived(clamp01((value - min) / (max - min || 1)))
  const zone = $derived<DitherColor>(ratio < low ? "green" : ratio > high ? "red" : "orange")

  let root: HTMLDivElement | undefined
  let canvas: HTMLCanvasElement | undefined

  let cols = 0
  const rows = 3 // h-1.5 track at CELL=2

  function paint() {
    const ctx = canvas?.getContext("2d", { willReadFrequently: true })
    if (!ctx || cols <= 0) return
    paintMeter(ctx, cols, rows, fillOf(zone), fillOf("grey"), ratio)
  }

  function resize() {
    if (!root || !canvas) return
    cols = Math.max(4, Math.round(root.getBoundingClientRect().width / CELL))
    canvas.width = cols
    canvas.height = rows
    paint()
  }

  onMount(() => {
    let ro: ResizeObserver | null = null
    requestAnimationFrame(() => {
      resize()
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(resize)
        if (root) ro.observe(root)
      }
    })
    return () => ro?.disconnect()
  })
  onChange(() => [value, min, max, low, high], paint)
</script>

<div
  bind:this={root}
  role="meter"
  aria-valuemin={min}
  aria-valuemax={max}
  aria-valuenow={value}
  class={cn("relative h-1.5 w-full overflow-hidden rounded-[2px]", className)}
>
  <canvas bind:this={canvas} aria-hidden="true" class="absolute inset-0 h-full w-full" style:image-rendering="pixelated"
  ></canvas>
</div>
