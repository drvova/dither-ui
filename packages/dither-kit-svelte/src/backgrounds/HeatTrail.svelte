<!-- HeatTrail: the pointer prints. Over its box a mouse or a pen lays down the
  kit's diamond in cells, hot; each cell cools down the ramp and thins out
  through the thresholds until the ground is still again. It listens on
  the window, so content over it (a heading, a key) never blocks the hand;
  a finger scrolls instead, and under reduced motion nothing prints. It
  paints only while something is cooling. `pinned`: the box is fixed to
  the viewport over a page that scrolls, and the print scrolls with the
  page, staying where it was laid. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { prefersReducedMotion } from "@dither-ui/kit/engine/dither-paint.ts"
  import {
    coolTrail,
    createTrail,
    fitTrail,
    paintTrail,
    scrollTrail,
    trailLift,
    trailTo,
    type TrailParams,
  } from "@dither-ui/kit/engine/heat-trail.ts"
  import { fillOf, type PixelColor } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { Classed } from "../runtime/props"
  import { useDitherMatrix } from "../runtime/screen.svelte"
  import { useDitherBackground } from "../runtime/surface.svelte"
  import type { HeatTrailProps } from "./heat-trail"

  const MAX_COLS = 480
  const MAX_ROWS = 300

  let {
    inks = ["#2f6fd0", "#a6abb1", "#e4e1d8", "#ff9632"] as PixelColor[],
    cool = 1.6,
    size = 3,
    cell = 4,
    paused = false,
    pinned = false,
    dpr,
    mixBlendMode,
    seed,
    class: className,
  }: Classed<HeatTrailProps> = $props()

  const params: TrailParams = $derived({ inks: inks.map(fillOf), cool, size })
  const matrix = useDitherMatrix(() => seed)

  let wrap: HTMLDivElement | undefined = $state()
  let canvas: HTMLCanvasElement | undefined = $state()

  let trail = createTrail(1, 1)
  /** Where the pointer went since the last paint, as fractions of the box;
   * null where a stroke ended. */
  let pending: ([number, number] | null)[] = []
  /** Whether anything is cooling: the surface paints only then. */
  let live = $state(false)

  function move(e: PointerEvent) {
    if (e.pointerType === "touch" || paused || prefersReducedMotion()) return
    const box = wrap?.getBoundingClientRect()
    if (!box?.width || !box.height) return
    const u = (e.clientX - box.left) / box.width
    const v = (e.clientY - box.top) / box.height
    if (u < 0 || v < 0 || u > 1 || v > 1) {
      if (pending.at(-1) !== null) pending.push(null)
      return
    }
    pending.push([u, v])
    live = true
  }
  const lift = () => pending.push(null)
  /** Pinned: how far the page scrolled under the print since the last paint, px. */
  let scrolled = 0
  // The scroll's baseline is the first scroll event's own reading: read at
  // mount, `scrollY` forced a layout of the whole page mid-mount.
  let lastY: number | null = null
  function scroll() {
    if (pinned && live && lastY !== null) scrolled += scrollY - lastY
    lastY = scrollY
  }
  onMount(() => {
    addEventListener("pointermove", move, { passive: true })
    addEventListener("scroll", scroll, { passive: true })
    document.documentElement.addEventListener("pointerleave", lift)
    return () => {
      removeEventListener("pointermove", move)
      removeEventListener("scroll", scroll)
      document.documentElement.removeEventListener("pointerleave", lift)
    }
  })

  useDitherBackground({
    wrap: () => wrap ?? null,
    canvas: () => canvas ?? null,
    cell: () => cell,
    maxCols: MAX_COLS,
    maxRows: MAX_ROWS,
    dpr: () => dpr,
    paused: () => paused || !live,
    renderMode: () => "live",
    precompiled: () => undefined,
    restart: () => [seed, dpr, cell],
    reads: () => [params, matrix()],
    frameRate: () => 0,
    render: (buffer, _clock, dt) => {
      // the field at the raster's size (a resize lets the old heat go)
      trail = fitTrail(trail, buffer.width, buffer.height)
      // pinned: the print rides the page, whole cells at a time
      const rowPx = (wrap?.clientHeight ?? 0) / buffer.height
      if (rowPx > 0) {
        const rows = Math.trunc(scrolled / rowPx)
        scrollTrail(trail, rows)
        scrolled -= rows * rowPx
      }
      for (const at of pending)
        if (at) trailTo(trail, at[0], at[1], params.size)
        else trailLift(trail)
      pending = []
      live = coolTrail(trail, dt, params.cool)
      paintTrail(buffer, trail, params, matrix())
    },
  })
</script>

<div
  bind:this={wrap}
  aria-hidden="true"
  class={cn("pointer-events-none relative block h-full w-full overflow-hidden", className)}
>
  <canvas
    bind:this={canvas}
    class="absolute inset-0 h-full w-full"
    style:image-rendering="pixelated"
    style:mix-blend-mode={mixBlendMode}
  ></canvas>
</div>
