<!-- A row of section links, the current one marked by a dithered underline
  that glides to the link picked. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { paintNavUnderline } from "@dither-ui/kit/engine/navigation.ts"
  import type { PixelColor } from "@dither-ui/kit/engine/pixel.ts"
  import { onChange } from "../runtime/surface.svelte"
  import type { DitherNavMenuProps } from "./props"

  let { items, modelValue, color = "blue" as PixelColor, label = "Sections", onUpdateModelValue }: DitherNavMenuProps =
    $props()

  let list: HTMLDivElement | undefined = $state()
  let canvas: HTMLCanvasElement | undefined = $state()
  const itemRefs: HTMLAnchorElement[] = []
  let underline = $state({ left: 0, width: 0 })

  function measure() {
    const active = itemRefs[items.findIndex((it) => it.label === modelValue)]
    if (!active) return
    underline = { left: active.offsetLeft, width: active.offsetWidth }
    if (canvas) paintNavUnderline(canvas, active.offsetWidth, color)
  }

  onMount(() => {
    let ro: ResizeObserver | null = null
    requestAnimationFrame(() => {
      measure()
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(measure)
        if (list) ro.observe(list)
      }
    })
    return () => ro?.disconnect()
  })
  onChange(
    () => [modelValue, items, color],
    () => queueMicrotask(measure),
  )
</script>

<nav class="relative" aria-label={label}
  ><div bind:this={list} class="flex gap-4"
    >{#each items as item, i (i)}<a
        bind:this={() => itemRefs[i], (el) => (itemRefs[i] = el)}
        href={item.href ?? "#"}
        aria-current={item.label === modelValue ? "page" : undefined}
        class={`pb-2 text-[12px] transition-colors focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none ${
          item.label === modelValue ? "text-foreground" : "text-muted-foreground hover:text-foreground"
        }`}
        onclick={(e) => {
          e.preventDefault()
          onUpdateModelValue?.(item.label)
        }}>{item.label}</a
      >{/each}</div
  ><canvas
    bind:this={canvas}
    aria-hidden="true"
    class="absolute bottom-0 h-[2px] transition-[left,width] ease-[var(--ease-pill)] duration-[var(--duration-pill)] motion-reduce:transition-none"
    style="image-rendering: pixelated; left: {underline.left}px; width: {underline.width}px"
  ></canvas></nav
>
