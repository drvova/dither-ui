<!-- A loading spinner (`role="status"`): a point in a continuous form space
  (shape, flow, detail) sampled by its seed, printed through the threshold
  matrix and turning on the kit clock; static, its first frame as an image. -->
<script lang="ts" module>
  const CELL = 2
</script>

<script lang="ts">
  import { spinnerFrame } from "@dither-ui/kit/engine/surface-paint.ts"
  import { onMount } from "svelte"
  import { directedTime, isDirected, onSeek } from "@dither-ui/kit/engine/clock.ts"
  import { SPINNER_DEFAULT, spinnerFromSeed } from "@dither-ui/kit/engine/dither-paint.ts"
  import { fillOf, pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { rasterSrc } from "@dither-ui/kit/engine/png.ts"
  import { precompiledSrc } from "@dither-ui/kit/engine/precompile.ts"
  import { createRasterBuffer, putRasterBuffer } from "@dither-ui/kit/engine/raster.ts"
  import { useDitherMatrix } from "../runtime/screen.svelte"
  import { useCanvasVisibility } from "../runtime/visibility.svelte"
  import { onChange } from "../runtime/surface.svelte"
  import type { DitherSpinnerProps } from "./props"

  let { size = 20, color = "blue", seed, renderMode = "live", precompiled: precompiledProp }: DitherSpinnerProps =
    $props()

  const spin = $derived(seed !== undefined ? spinnerFromSeed(seed) : SPINNER_DEFAULT)
  const matrix = useDitherMatrix(() => seed)

  const cellsOf = () => Math.max(8, Math.round(size / CELL))
  // A static spinner is its first frame, known at render: printed once at a
  // pixel a cell (on the server too) and scaled crisp by the browser, no canvas.
  const precompiled = $derived(
    precompiledSrc(precompiledProp) ??
      (renderMode === "static" ? rasterSrc(spinnerFrame(cellsOf(), fillOf(color), 0, matrix(), spin)) : undefined),
  )
  let canvasRef: HTMLCanvasElement | undefined = $state()

  let teardown: (() => void) | undefined
  let wake: (() => void) | undefined
  let restartToken = 0
  // Pause the spin loop while scrolled/panned off-screen; resume on re-entry.
  const isVisible = useCanvasVisibility(
    () => canvasRef,
    () => wake?.(),
  )

  function init(): (() => void) | undefined {
    const canvas = canvasRef
    if (precompiled) return undefined
    const ctx = canvas?.getContext("2d", { willReadFrequently: true })
    if (!canvas || !ctx) return undefined
    const fill = fillOf(color)
    const cells = cellsOf()
    canvas.width = cells
    canvas.height = cells

    let raf = 0
    let last = 0
    const buffer = createRasterBuffer(cells, cells)
    let imageData: ImageData | undefined

    const paintAt = (ms: number) => {
      spinnerFrame(cells, fill, (ms * spin.speed) % 1, matrix(), spin, buffer)
      imageData = putRasterBuffer(ctx, buffer, imageData)
    }
    paintAt(0)

    wake = undefined
    let unseek: (() => void) | undefined
    if (!pixelPrefersReducedMotion()) {
      const frame = (now: number) => {
        raf = 0
        if (!isVisible() || isDirected()) return // off-screen or directed: no loop
        if (now - last < 33) {
          raf = requestAnimationFrame(frame)
          return
        }
        last = now
        paintAt(now)
        raf = requestAnimationFrame(frame)
      }
      wake = () => {
        if (isDirected()) paintAt(directedTime() ?? 0)
        else if (!raf) raf = requestAnimationFrame(frame)
      }
      // Directed (clock.ts): the phase is the moment's, no frames requested.
      unseek = onSeek((ms) => {
        if (ms === null) {
          wake?.()
          return
        }
        if (raf) cancelAnimationFrame(raf)
        raf = 0
        paintAt(ms)
      })
      wake()
    }

    return () => {
      if (raf) cancelAnimationFrame(raf)
      unseek?.()
    }
  }

  function restartRuntime() {
    const token = ++restartToken
    teardown?.()
    teardown = undefined
    if (precompiled) return
    queueMicrotask(() => {
      if (token !== restartToken || precompiled) return
      teardown = init()
    })
  }

  onMount(() => {
    restartRuntime()
    return () => {
      restartToken += 1
      teardown?.()
    }
  })
  // `spin` and `matrix` are what a still spinner (static mode, reduced
  // motion) printed its one frame from: the seed's, and the screen's.
  onChange(() => [size, color, spin, matrix(), renderMode, precompiled], restartRuntime)

  const box = $derived(`width: ${size}px; height: ${size}px; image-rendering: pixelated`)
</script>

<span role="status" aria-label="Loading" class="inline-flex">
  {#if precompiled}<img src={precompiled} alt="" style={box} />{:else}<canvas bind:this={canvasRef} style={box}
    ></canvas>{/if}
</span>
