<!-- Gauge: an instrument dial reading a value, read-only (`role="meter"`).
  A 240-degree band printed cell by cell through the threshold matrix,
  filled to the needle, the zone past `warn` (a share of the scale; null
  for none) in the warning ink; ticks and numerals on the scale, the
  reading under the hub. The needle settles on the kit's spring when the
  value changes; under reduced motion, or a director's clock, it stands on
  the reading. Square, as wide as its box. -->
<script lang="ts" module>
  const CELL = 2
  const SETTLE_MS = 600
</script>

<script lang="ts">
  import { onMount } from "svelte"
  import { isDirected, onSeek } from "@dither-ui/kit/engine/clock.ts"
  import { gaugeMinor, gaugeNeedle, gaugeNumerals, gaugeScale, paintGauge } from "@dither-ui/kit/engine/gauge.ts"
  import { clamp01, fillOf, pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { spring } from "@dither-ui/kit/engine/spring.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useDitherMatrix } from "../runtime/screen.svelte"
  import { onChange } from "../runtime/surface.svelte"
  import type { DitherGaugeProps } from "./props"

  let {
    value,
    min = 0,
    max = 100,
    ticks = 10,
    warn = 0.8,
    label,
    decimals = 0,
    color = "grey",
    warnColor = "orange",
    seed,
    class: className,
  }: DitherGaugeProps = $props()

  const target = $derived(clamp01((value - min) / (max - min || 1)))
  // svelte-ignore state_referenced_locally
  let shown = $state(target)
  const matrix = useDitherMatrix(() => seed)

  let root: HTMLDivElement | undefined
  let canvas: HTMLCanvasElement | undefined
  let cells = 0

  function paint() {
    const ctx = canvas?.getContext("2d", { willReadFrequently: true })
    if (!ctx || cells <= 0) return
    paintGauge(ctx, cells, fillOf(color), fillOf("grey"), fillOf(warnColor), shown, warn, matrix())
  }

  function resize() {
    if (!root || !canvas) return
    cells = Math.max(16, Math.round(root.getBoundingClientRect().width / CELL))
    canvas.width = cells
    canvas.height = cells
    paint()
  }

  // The needle: from where it stands to the reading on the spring.
  let raf = 0
  function settle() {
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    const from = shown
    const to = target
    if (from === to) return
    if (pixelPrefersReducedMotion() || isDirected()) {
      shown = to
      return
    }
    const t0 = performance.now()
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / SETTLE_MS)
      shown = from + (to - from) * spring(p)
      raf = p < 1 && !isDirected() ? requestAnimationFrame(step) : 0
      if (!raf) shown = to
    }
    raf = requestAnimationFrame(step)
  }

  onMount(() => {
    const unseek = onSeek(() => {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      shown = target
    })
    let ro: ResizeObserver | null = null
    requestAnimationFrame(() => {
      resize()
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
  onChange(() => target, settle)
  onChange(() => [shown, matrix(), warn, color, warnColor], paint)

  const format = (n: number) => n.toFixed(decimals)
  const reading = $derived(format(value))
  const scale = $derived(gaugeScale(ticks, min, max))
  const minor = $derived(gaugeMinor(ticks))
  const needle = $derived(gaugeNeedle(shown))
  const hub = $derived(`rgb(${fillOf(warnColor).join(" ")})`)
  const numerals = $derived(gaugeNumerals(ticks))
</script>

<div
  bind:this={root}
  role="meter"
  aria-valuemin={min}
  aria-valuemax={max}
  aria-valuenow={value}
  aria-valuetext={label ? `${reading} ${label}` : reading}
  aria-label={label}
  class={cn("relative aspect-square w-full text-foreground", className)}
>
  <canvas bind:this={canvas} aria-hidden="true" class="absolute inset-0 h-full w-full" style:image-rendering="pixelated"
  ></canvas><svg viewBox="0 0 100 100" aria-hidden="true" class="absolute inset-0 h-full w-full font-mono">
    {#each minor as m, i (i)}
      <line x1={m.x1} y1={m.y1} x2={m.x2} y2={m.y2} stroke="currentColor" stroke-width="0.6" opacity="0.45" />
    {/each}
    {#each scale as s, i (i)}
      <g>
        <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke="currentColor" stroke-width="1.2" />
        {#if numerals && s.named}
          <text
            x={s.nx}
            y={s.ny}
            font-size="5.5"
            text-anchor="middle"
            dominant-baseline="central"
            fill="currentColor"
            opacity="0.7">{s.text}</text
          >
        {/if}
      </g>
    {/each}
    <line
      x1={needle.x1}
      y1={needle.y1}
      x2={needle.x2}
      y2={needle.y2}
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
    />
    <circle cx="50" cy="50" r="3.6" fill={hub} />
    <text
      x="50"
      y="73"
      font-size="10"
      text-anchor="middle"
      dominant-baseline="central"
      fill="currentColor"
      style:font-variant-numeric="tabular-nums">{reading}</text
    >
    {#if label}
      <text x="50" y="83" font-size="5" text-anchor="middle" dominant-baseline="central" fill="currentColor" opacity="0.6"
        >{label}</text
      >
    {/if}
  </svg>
</div>
