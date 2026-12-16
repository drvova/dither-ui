<!-- Rings of `color` that spread from the pointer's path, a ring every
  22 px, each growing to `maxRadius` and fading over `duration` ms. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { SplashCursorProps } from "./props"

  type Ripple = { x: number; y: number; t0: number }

  let { color = "#3DA5FF", maxRadius = 60, duration = 700, class: className, children }: SplashCursorProps = $props()

  let wrap: HTMLDivElement | undefined
  let canvas: HTMLCanvasElement | undefined
  let ripples: Ripple[] = []
  let raf = 0
  let last = { x: 0, y: 0 }

  function resize() {
    const c = canvas
    const w = wrap
    if (!c || !w) return
    const r = w.getBoundingClientRect()
    c.width = Math.max(1, r.width)
    c.height = Math.max(1, r.height)
  }
  function onMove(e: PointerEvent) {
    if (pixelPrefersReducedMotion()) return
    const r = wrap?.getBoundingClientRect()
    if (!r) return
    const x = e.clientX - r.left
    const y = e.clientY - r.top
    if (Math.hypot(x - last.x, y - last.y) < 22) return
    last = { x, y }
    ripples.push({ x, y, t0: performance.now() })
    if (!raf) raf = requestAnimationFrame(frame)
  }
  function frame(now: number) {
    const c = canvas
    const ctx = c?.getContext("2d")
    if (!c || !ctx) {
      raf = 0
      return
    }
    ctx.clearRect(0, 0, c.width, c.height)
    ripples = ripples.filter((r) => now - r.t0 < duration)
    ctx.strokeStyle = color
    for (const r of ripples) {
      // A frame is stamped at its start, so the move that asked for it can
      // be later than it: the ring starts at nothing, never before it.
      const p = Math.max(0, (now - r.t0) / duration)
      ctx.globalAlpha = (1 - p) * 0.7
      ctx.lineWidth = 2 * (1 - p)
      ctx.beginPath()
      ctx.arc(r.x, r.y, p * maxRadius, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    raf = ripples.length ? requestAnimationFrame(frame) : 0
  }

  onMount(() => {
    resize()
    const ro = new ResizeObserver(resize)
    if (wrap) ro.observe(wrap)
    return () => {
      if (raf) cancelAnimationFrame(raf)
      ro.disconnect()
    }
  })
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div bind:this={wrap} class={cn("relative overflow-hidden", className)} onpointermove={onMove}>{@render children?.()}<canvas
    bind:this={canvas}
    class="pointer-events-none absolute inset-0 h-full w-full"
    aria-hidden="true"
  ></canvas></div>
