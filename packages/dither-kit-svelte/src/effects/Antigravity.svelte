<!-- Motes of `color` rising through the box like bubbles, swaying as they
  go, drawn on the kit clock so any moment prints the same however it was
  reached. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { MOTE_FPS, moteAt } from "@dither-ui/kit/engine/effect-motion.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useKitTime } from "../runtime/kit-time.svelte"
  import type { AntigravityProps } from "./props"

  let { color = "#7CFF67", count = 40, speed = 1, class: className, children }: AntigravityProps = $props()

  let wrap: HTMLDivElement | undefined = $state()
  let canvas: HTMLCanvasElement | undefined = $state()
  let size = $state({ w: 1, h: 1 })
  const kit = useKitTime(() => wrap)

  function paint(ms: number) {
    const c = canvas
    const { w, h } = size
    if (c && c.width !== w) c.width = w
    if (c && c.height !== h) c.height = h
    const ctx = c?.getContext("2d")
    if (!ctx) return
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = color
    const f = (ms * MOTE_FPS) / 1000
    for (let i = 0, n = Math.max(1, Math.round(count)); i < n; i++) {
      const m = moteAt(i, w, h, speed, f)
      ctx.globalAlpha = 0.3 + m.r * 0.2
      ctx.beginPath()
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  onMount(() => {
    const resize = () => {
      const r = wrap?.getBoundingClientRect()
      if (!r) return
      const w = Math.max(1, r.width)
      const h = Math.max(1, r.height)
      if (w !== size.w || h !== size.h) size = { w, h }
    }
    resize()
    const ro = new ResizeObserver(resize)
    if (wrap) ro.observe(wrap)
    return () => ro.disconnect()
  })
  $effect(() => paint(kit.time))
</script>

<div bind:this={wrap} class={cn("relative overflow-hidden", className)}>{@render children?.()}<canvas
    bind:this={canvas}
    class="pointer-events-none absolute inset-0 h-full w-full"
    aria-hidden="true"
  ></canvas></div>
