<!-- A field of short lines of `color`, every `gap` px, each turned to point
  at the pointer (at the centre until it moves). -->
<script lang="ts">
  import { onMount } from "svelte"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { MagnetLinesProps } from "./props"

  let { color = "#7CFF67", gap = 28, lineLength = 14, class: className, children }: MagnetLinesProps = $props()

  let wrap: HTMLDivElement | undefined
  let canvas: HTMLCanvasElement | undefined
  let W = 1
  let H = 1
  // Where the lines point: the pointer once it has moved, else the centre.
  let pointer: { x: number; y: number } | null = null

  function draw() {
    const c = canvas
    const ctx = c?.getContext("2d")
    if (!c || !ctx) return
    const m = pointer ?? { x: W / 2, y: H / 2 }
    ctx.clearRect(0, 0, W, H)
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    const half = lineLength / 2
    for (let y = gap / 2; y < H; y += gap) {
      for (let x = gap / 2; x < W; x += gap) {
        const a = Math.atan2(m.y - y, m.x - x)
        const dx = Math.cos(a) * half
        const dy = Math.sin(a) * half
        ctx.beginPath()
        ctx.moveTo(x - dx, y - dy)
        ctx.lineTo(x + dx, y + dy)
        ctx.stroke()
      }
    }
  }
  function resize() {
    const c = canvas
    const w = wrap
    if (!c || !w) return
    const r = w.getBoundingClientRect()
    W = c.width = Math.max(1, r.width)
    H = c.height = Math.max(1, r.height)
    draw()
  }
  function onMove(e: PointerEvent) {
    const r = wrap?.getBoundingClientRect()
    if (!r) return
    pointer = { x: e.clientX - r.left, y: e.clientY - r.top }
    draw()
  }

  onMount(() => {
    resize()
    const ro = new ResizeObserver(() => resize())
    if (wrap) ro.observe(wrap)
    return () => ro.disconnect()
  })
  // A new look redraws: compared by value, the first drawn on mount.
  // svelte-ignore state_referenced_locally
  let drawn = [color, gap, lineLength].join()
  $effect(() => {
    const now = [color, gap, lineLength].join()
    if (now === drawn) return
    drawn = now
    draw()
  })
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div bind:this={wrap} class={cn("relative overflow-hidden", className)} onpointermove={onMove}>{@render children?.()}<canvas
    bind:this={canvas}
    class="pointer-events-none absolute inset-0 h-full w-full"
    aria-hidden="true"
  ></canvas></div>
