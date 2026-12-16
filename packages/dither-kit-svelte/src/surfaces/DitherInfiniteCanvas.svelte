<!-- Pannable, zoomable work surface — drag to pan, wheel to zoom toward the
  cursor, the dotted field rides the same transform so space feels real.
  Content lives in the children at world coordinates. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { wheelZoom } from "@dither-ui/kit/engine/gesture.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { onChange } from "../runtime/surface.svelte"
  import type { DitherInfiniteCanvasProps } from "./props"

  let {
    zoom = 1,
    onUpdateZoom,
    minZoom = 0.25,
    maxZoom = 3,
    pattern = "dots",
    cell = 16,
    label = "Infinite canvas",
    class: className,
    children,
  }: DitherInfiniteCanvasProps = $props()

  let el: HTMLDivElement | undefined
  let tx = $state(0)
  let ty = $state(0)
  // svelte-ignore state_referenced_locally
  let z = $state(zoom)
  onChange(
    () => zoom,
    () => (z = Math.min(maxZoom, Math.max(minZoom, zoom))),
  )

  let pointerId = -1
  let lastX = 0
  let lastY = 0
  let panning = $state(false)

  function down(e: PointerEvent) {
    if (e.button !== 0) return
    panning = true
    pointerId = e.pointerId
    lastX = e.clientX
    lastY = e.clientY
    el?.setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent) {
    if (!panning || e.pointerId !== pointerId) return
    tx = tx + e.clientX - lastX
    ty = ty + e.clientY - lastY
    lastX = e.clientX
    lastY = e.clientY
  }
  function up(e: PointerEvent) {
    if (e.pointerId === pointerId) panning = false
  }
  /** Wheel zoom anchored to the cursor: the world point under it stays put. */
  function wheel(e: WheelEvent) {
    e.preventDefault()
    const r = el?.getBoundingClientRect()
    if (!r) return
    const next = wheelZoom({ x: tx, y: ty, zoom: z }, e.clientX - r.left, e.clientY - r.top, e.deltaY, minZoom, maxZoom)
    tx = next.x
    ty = next.y
    z = next.zoom
    onUpdateZoom?.(next.zoom)
  }
  // Not passive: the wheel zooms the surface, never scrolls the page.
  onMount(() => {
    el?.addEventListener("wheel", wheel)
    return () => el?.removeEventListener("wheel", wheel)
  })

  const layer = $derived.by(() => {
    const c = `${cell * z}px ${cell * z}px`
    if (pattern === "dots")
      return `background-image: radial-gradient(var(--border) 1px, transparent 1px); background-size: ${c}; `
    if (pattern === "grid")
      return `background-image: linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px); background-size: ${c}; `
    return ""
  })
</script>

<div
  bind:this={el}
  role="group"
  aria-label={label}
  class={cn(
    "relative touch-none overflow-hidden bg-background/40 select-none",
    panning ? "cursor-grabbing" : "cursor-grab",
    className,
  )}
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={up}
>
  <div
    aria-hidden="true"
    class="pointer-events-none absolute inset-0 opacity-40"
    style={`${layer}background-position: ${tx}px ${ty}px`}
  ></div><div class="absolute top-0 left-0 origin-top-left" style:transform={`translate(${tx}px, ${ty}px) scale(${z})`}>
    {@render children?.()}
  </div>
</div>
