<!-- Scope: an oscilloscope screen tracing a signal (`role="img"`). A named
  wave (`sine`, `square`, `triangle`, `saw`) drifts at `speed` cycles a
  second with an afterglow of its earlier phases; samples (-1..1 across the
  screen) trace as given, repainted when they change. The beam prints
  through the threshold matrix, bright where it moves slowly and faint on
  its edges, over a graticule of 10 by 8 divisions. Under reduced motion,
  or off screen, the wave holds still; a director's clock sets its phase.
  5:4, as wide as its box. -->
<script lang="ts" module>
  import { SCOPE_GRATICULE } from "@dither-ui/kit/engine/scope.ts"

  const CELL = 2
  const FRAME_MS = 33
  /** The graticule: a line on each division, the centre axes ticked in fifths. */
  const lines = SCOPE_GRATICULE
</script>

<script lang="ts">
  import { onMount } from "svelte"
  import { directedTime, isDirected, onSeek } from "@dither-ui/kit/engine/clock.ts"
  import { fillOf, pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { paintScope, scopeRows } from "@dither-ui/kit/engine/scope.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useDitherMatrix } from "../runtime/screen.svelte"
  import { useCanvasVisibility } from "../runtime/visibility.svelte"
  import { onChange } from "../runtime/surface.svelte"
  import type { DitherScopeProps } from "./props"

  let {
    signal = "sine",
    cycles = 2,
    speed = 0.5,
    gain = 0.8,
    afterglow = 0.6,
    label,
    color = "green",
    seed,
    class: className,
  }: DitherScopeProps = $props()

  const matrix = useDitherMatrix(() => seed)
  let root: HTMLDivElement | undefined
  let canvas: HTMLCanvasElement | undefined
  let w = 0
  let h = 0
  let phase = 0

  function paint() {
    const ctx = canvas?.getContext("2d", { willReadFrequently: true })
    if (!ctx || w <= 0) return
    paintScope(ctx, w, h, fillOf(color), { signal, cycles, phase, gain, afterglow }, matrix())
  }

  function resize() {
    if (!root || !canvas) return
    w = Math.max(20, Math.round(root.getBoundingClientRect().width / CELL))
    h = scopeRows(w)
    canvas.width = w
    canvas.height = h
    paint()
  }

  // The drift: a frame every FRAME_MS while it is seen, a moving wave and motion allowed.
  const drifts = () => typeof signal === "string" && speed !== 0 && !pixelPrefersReducedMotion()
  let raf = 0
  let last = 0
  const frame = (now: number) => {
    raf = 0
    if (!visible() || isDirected() || !drifts()) return
    if (now - last >= FRAME_MS) {
      last = now
      phase = (now / 1000) * speed
      paint()
    }
    raf = requestAnimationFrame(frame)
  }
  const wake = () => {
    if (isDirected()) {
      phase = ((directedTime() ?? 0) / 1000) * speed
      paint()
    } else if (!raf && drifts()) raf = requestAnimationFrame(frame)
  }
  const visible = useCanvasVisibility(() => root, wake)

  onMount(() => {
    const unseek = onSeek((ms) => {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      if (ms === null) return wake()
      phase = drifts() ? (ms / 1000) * speed : 0
      paint()
    })
    let ro: ResizeObserver | null = null
    requestAnimationFrame(() => {
      resize()
      wake()
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(resize)
        if (root) ro.observe(root)
      }
    })
    return () => {
      unseek()
      if (raf) cancelAnimationFrame(raf)
      ro?.disconnect()
    }
  })
  onChange(() => [matrix(), signal, cycles, gain, afterglow, color], paint)
  onChange(() => [speed, signal], wake)

  const name = $derived(label ?? (typeof signal === "string" ? `${signal} wave` : "Signal"))
</script>

<div
  bind:this={root}
  role="img"
  aria-label={name}
  class={cn("relative aspect-[5/4] w-full overflow-hidden text-foreground", className)}
>
  <canvas bind:this={canvas} aria-hidden="true" class="absolute inset-0 h-full w-full" style:image-rendering="pixelated"
  ></canvas><svg viewBox="0 0 100 80" aria-hidden="true" class="absolute inset-0 h-full w-full font-mono">
    <g stroke="currentColor" stroke-width="0.25" opacity="0.18">
      {#each lines.across as x (x)}<line x1={x} y1="0" x2={x} y2="80" />{/each}
      {#each lines.up as y (y)}<line x1="0" y1={y} x2="100" y2={y} />{/each}
    </g>
    <g stroke="currentColor" stroke-width="0.3" opacity="0.4">
      <line x1="50" y1="0" x2="50" y2="80" />
      <line x1="0" y1="40" x2="100" y2="40" />
      {#each lines.ticksX as x (x)}<line x1={x} y1="39.2" x2={x} y2="40.8" />{/each}
      {#each lines.ticksY as y (y)}<line x1="49.2" y1={y} x2="50.8" y2={y} />{/each}
    </g>
    {#if label}
      <text x="3" y="6" font-size="4" fill="currentColor" opacity="0.65">{label}</text>
    {/if}
  </svg>
</div>
