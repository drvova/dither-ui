<!-- The cells of a `gap` px grid the pointer crosses light up in `color`
  and fade out. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { PixelTrailProps } from "./props"

  const LIFE = 650

  let { color = "#7CFF67", gap = 24, class: className, children }: PixelTrailProps = $props()

  let wrap: HTMLDivElement | undefined
  let canvas: HTMLCanvasElement | undefined
  const lit = new Map<string, number>()
  let raf = 0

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
    const cx = Math.floor((e.clientX - r.left) / gap)
    const cy = Math.floor((e.clientY - r.top) / gap)
    lit.set(`${cx},${cy}`, performance.now())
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
    ctx.fillStyle = color
    const s = gap * 0.7
    for (const [k, t] of lit) {
      const age = now - t
      if (age > LIFE) {
        lit.delete(k)
        continue
      }
      const [cx, cy] = k.split(",").map(Number)
      ctx.globalAlpha = 1 - age / LIFE
      ctx.fillRect(cx * gap + (gap - s) / 2, cy * gap + (gap - s) / 2, s, s)
    }
    ctx.globalAlpha = 1
    raf = lit.size ? requestAnimationFrame(frame) : 0
  }

  onMount(() => {
    resize()
    const ro = new ResizeObserver(resize)
    if (wrap) ro.observe(wrap)
    return () => {
      ro.disconnect()
      if (raf) cancelAnimationFrame(raf)
    }
  })
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div bind:this={wrap} class={cn("relative overflow-hidden", className)} onpointermove={onMove}>{@render children?.()}<canvas
    bind:this={canvas}
    class="pointer-events-none absolute inset-0 h-full w-full"
    aria-hidden="true"
  ></canvas></div>
