<!-- A sheet of the heat (`heat.ts`) on the kit's background runtime, where
  its `field` lets it print: the close's band, a plate. Painted at a film's
  cadence while the page drives it (`paused` false), held otherwise, one
  still frame under reduced motion; it follows the hand over its box. It
  prints through the screen around it (`DitherScreen`). The close, while it
  runs, is painted off the main thread (`heat-offload.ts`); a still sheet
  (a plate, the close held) paints here. -->
<script lang="ts" module>
  import { fillOf } from "@dither-ui/kit/engine/pixel.ts"
  import { RAMP as INKS } from "./plate"

  const RAMP = INKS.map(fillOf)
</script>

<script lang="ts">
  import { onMount } from "svelte"
  import { useDitherBackground } from "@dither-ui/kit/svelte/runtime/surface.svelte.ts"
  import { useDitherMatrix } from "@dither-ui/kit/svelte/runtime/screen.svelte.ts"
  import { CLOSE, CLOSE_GRAIN, closeField, type HeatField, type HeatGrain, paintHeat } from "./heat"
  import { offloadHeat, spawnHeatWorker } from "./heat-offload"
  import "./HeatPrint.css"

  let {
    paused,
    field = closeField,
    grain = CLOSE_GRAIN,
    seed = 9,
  }: { paused: boolean; field?: HeatField; grain?: HeatGrain; seed?: number } = $props()

  const matrix = useDitherMatrix(() => seed)
  let wrap: HTMLDivElement | undefined
  let canvas: HTMLCanvasElement | undefined

  let hand: [number, number] | null = null
  function point(e: PointerEvent) {
    const box = wrap?.getBoundingClientRect()
    if (!box) return
    const x = e.clientX - box.left
    const y = e.clientY - box.top
    hand = x >= 0 && y >= 0 && x <= box.width && y <= box.height ? [x, y] : null
  }
  const offload = offloadHeat(spawnHeatWorker)
  onMount(() => {
    addEventListener("pointermove", point, { passive: true })
    return () => {
      removeEventListener("pointermove", point)
      offload.stop()
    }
  })
  const running = () => !paused && field === closeField && grain === CLOSE_GRAIN

  useDitherBackground({
    wrap: () => wrap ?? null,
    canvas: () => canvas ?? null,
    cell: CLOSE.cell,
    maxCols: 1200,
    maxRows: 900,
    dpr: () => 1,
    paused: () => paused,
    renderMode: () => "live",
    precompiled: () => undefined,
    restart: () => [field, grain, seed],
    reads: () => [matrix(), running()],
    frameRate: () => CLOSE.fps,
    render: (buffer, clock) =>
      running()
        ? offload.paint(buffer, clock, clock + 1 / CLOSE.fps, hand, RAMP, matrix())
        : paintHeat(buffer, clock, hand, CLOSE.cell, RAMP, matrix(), field, grain),
  })
</script>

<div bind:this={wrap} aria-hidden="true" class="heat-print-scope heat-print"
  ><canvas bind:this={canvas} style:image-rendering="pixelated"></canvas></div
>
