<!-- A one-cell rule whose pixels drop out toward both ends through the Bayer
  matrix — DitherImage's edge-dissolve recipe applied to a rule. -->
<script lang="ts" module>
  const CELL = 2
</script>

<script lang="ts">
  import { paintSeparator } from "@dither-ui/kit/engine/surface-paint.ts"
  import { onMount } from "svelte"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { onChange } from "../runtime/surface.svelte"
  import type { DitherSeparatorProps } from "./props"

  let { orientation = "horizontal", class: className }: DitherSeparatorProps = $props()

  let wrap: HTMLDivElement | undefined
  let canvas: HTMLCanvasElement | undefined

  function paint() {
    const ctx = canvas?.getContext("2d", { willReadFrequently: true })
    if (!wrap || !canvas || !ctx) return
    const box = wrap.getBoundingClientRect()
    const vertical = orientation === "vertical"
    const cells = Math.max(4, Math.round((vertical ? box.height : box.width) / CELL))
    canvas.width = vertical ? 1 : cells
    canvas.height = vertical ? cells : 1
    paintSeparator(ctx, cells, vertical)
  }

  onMount(() => {
    let ro: ResizeObserver | null = null
    requestAnimationFrame(() => {
      paint()
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(paint)
        if (wrap) ro.observe(wrap)
      }
    })
    return () => ro?.disconnect()
  })
  onChange(() => orientation, paint)
</script>

<div
  bind:this={wrap}
  role="separator"
  aria-orientation={orientation}
  class={cn("relative", orientation === "vertical" ? "h-full w-[2px]" : "h-[2px] w-full", className)}
>
  <canvas bind:this={canvas} aria-hidden="true" class="absolute inset-0 h-full w-full" style:image-rendering="pixelated"
  ></canvas>
</div>
