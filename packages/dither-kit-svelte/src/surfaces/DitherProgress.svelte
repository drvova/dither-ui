<!-- A progress bar (`role="progressbar"`): a dithered track filled to the
  value, or, indeterminate, a band scrolling along it on the kit clock. -->
<script lang="ts" module>
  const CELL = 2
</script>

<script lang="ts">
  import { paintProgress, progressBand } from "@dither-ui/kit/engine/surface-paint.ts"
  import { onMount } from "svelte"
  import { directedTime, isDirected, onSeek } from "@dither-ui/kit/engine/clock.ts"
  import { kitFromSeed } from "@dither-ui/kit/engine/dither-paint.ts"
  import { clamp01, fillOf, type PixelColor, pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useDitherMatrix } from "../runtime/screen.svelte"
  import { useCanvasVisibility } from "../runtime/visibility.svelte"
  import { onChange } from "../runtime/surface.svelte"
  import type { DitherProgressProps } from "./props"

  let {
    value = 0,
    color: colorProp,
    seed,
    indeterminate = false,
    class: className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
  }: DitherProgressProps = $props()

  const s = $derived(seed !== undefined ? kitFromSeed(seed) : null)
  const color = $derived<PixelColor>(colorProp ?? s?.hue ?? "blue")
  const matrix = useDitherMatrix(() => seed)

  let rootRef: HTMLDivElement | undefined
  let canvasRef: HTMLCanvasElement | undefined
  // Pause the indeterminate loop while off-screen; syncLoop resumes it on re-entry.
  const isVisible = useCanvasVisibility(
    () => canvasRef,
    () => syncLoop(),
  )

  let raf = 0
  let cols = 0
  const rows = 3 // h-1.5 track at CELL=2
  // The band the canvas holds: it moves one cell per 50ms while the loop runs
  // every frame, so a frame whose band has not moved is not painted again.
  let shown: number | null | undefined

  function paint(at: number | null) {
    const canvas = canvasRef
    const ctx = canvas?.getContext("2d", { willReadFrequently: true })
    if (!canvas || !ctx || cols <= 0) return
    paintProgress(ctx, cols, rows, fillOf(color), fillOf("grey"), clamp01(value / 100), at, matrix())
    shown = at
  }

  /** The band's column now: none when determinate, a still 40% band under
   * reduced motion, else where the moment puts it (one step per 50ms), the
   * directed one or the wall clock's. */
  function band(): number | null {
    if (!indeterminate) return null
    return progressBand(cols, directedTime() ?? performance.now(), pixelPrefersReducedMotion())
  }

  const repaint = () => paint(band())

  function tick() {
    if (!isVisible() || isDirected()) {
      raf = 0
      return // off-screen or directed: no loop
    }
    const now = band()
    if (now !== shown) paint(now)
    raf = requestAnimationFrame(tick)
  }

  function syncLoop() {
    const animate = indeterminate && !pixelPrefersReducedMotion()
    if (animate && isDirected()) {
      repaint()
      return
    }
    if (animate && !raf) raf = requestAnimationFrame(tick)
    if (!animate && raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
    repaint()
  }

  function resize() {
    const root = rootRef
    const canvas = canvasRef
    if (!root || !canvas) return
    cols = Math.max(4, Math.round(root.getBoundingClientRect().width / CELL))
    canvas.width = cols
    canvas.height = rows
    repaint()
  }

  onMount(() => {
    let ro: ResizeObserver | null = null
    // Directed (clock.ts): the band sits where the moment puts it.
    const unseek = onSeek((ms) => {
      if (!indeterminate || pixelPrefersReducedMotion()) return
      if (ms === null) {
        syncLoop()
        return
      }
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      repaint()
    })
    requestAnimationFrame(() => {
      resize()
      syncLoop()
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(resize)
        if (rootRef) ro.observe(rootRef)
      }
    })
    return () => {
      unseek()
      if (raf) cancelAnimationFrame(raf)
      ro?.disconnect()
    }
  })
  onChange(() => [value, color, indeterminate, matrix()], syncLoop)
</script>

<div
  bind:this={rootRef}
  role="progressbar"
  aria-label={ariaLabel}
  aria-labelledby={ariaLabelledby}
  aria-valuemin={indeterminate ? undefined : 0}
  aria-valuemax={indeterminate ? undefined : 100}
  aria-valuenow={indeterminate ? undefined : value}
  class={cn("relative h-1.5 w-full overflow-hidden rounded-[2px]", className)}
>
  <canvas
    bind:this={canvasRef}
    aria-hidden="true"
    class="absolute inset-0 h-full w-full"
    style:image-rendering="pixelated"
  ></canvas>
</div>
