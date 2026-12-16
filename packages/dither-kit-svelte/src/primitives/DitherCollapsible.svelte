<!-- One disclosure: a titled button that unfolds its panel through the
  house 0fr -> 1fr grid trick, the panel edged by the kit's dithered rail. -->
<script lang="ts">
  import { onMount } from "svelte"
  import type { PixelColor } from "@dither-ui/kit/engine/pixel.ts"
  import { paintRail } from "@dither-ui/kit/engine/rail.ts"
  import type { DitherCollapsibleProps } from "./props"

  let { title, modelValue = false, color = "blue", onUpdateModelValue, children }: DitherCollapsibleProps = $props()

  const uid = $props.id()
  const id = `dither-collapsible-${uid}`
  let rail: HTMLCanvasElement | undefined

  function paint() {
    const canvas = rail
    if (canvas) paintRail(canvas, color)
  }

  onMount(() => {
    let ro: ResizeObserver | null = null
    requestAnimationFrame(() => {
      paint()
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(paint)
        if (rail) ro.observe(rail)
      }
    })
    return () => ro?.disconnect()
  })
  // A new colour repaints; the first is painted on the frame after mount.
  // svelte-ignore state_referenced_locally
  let painted: PixelColor = color
  $effect(() => {
    if (color === painted) return
    painted = color
    paint()
  })
</script>

<div><button
    type="button"
    aria-expanded={modelValue}
    aria-controls={id}
    class="flex w-full items-center justify-between gap-2 py-2 text-left text-[13px] text-foreground transition-colors focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
    onclick={() => onUpdateModelValue?.(!modelValue)}
  ><span>{title}</span><span
      aria-hidden="true"
      class="text-muted-foreground transition-transform duration-200 motion-reduce:transition-none"
      class:rotate-90={modelValue}
    >
      ›
    </span></button><div
    {id}
    inert={!modelValue}
    class="grid transition-[grid-template-rows] duration-200 motion-reduce:transition-none"
    style:grid-template-rows={modelValue ? "1fr" : "0fr"}
  ><div class="overflow-hidden"><div class="flex gap-3 pt-1 pb-2"><div class="relative w-[2px] self-stretch"><canvas
            bind:this={rail}
            aria-hidden="true"
            class="absolute inset-0 h-full w-full"
            style:image-rendering="pixelated"
          ></canvas></div><div class="min-w-0 flex-1 text-[13px] leading-relaxed text-muted-foreground">{@render children?.()}</div></div></div></div></div>
